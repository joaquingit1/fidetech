// Notion sync helpers. Optional: if NOTION_API_KEY is empty we skip silently.
import { env } from "./env.ts";
import { db } from "./db.ts";

const NOTION_API = "https://api.notion.com/v1";
const NOTION_VERSION = "2022-06-28";

function nh(): Headers {
  const h = new Headers();
  h.set("Content-Type", "application/json");
  h.set("Authorization", `Bearer ${env.NOTION_API_KEY()}`);
  h.set("Notion-Version", NOTION_VERSION);
  return h;
}

function isOn(): boolean {
  return !!env.NOTION_API_KEY() && !!env.NOTION_VOLUNTEERS_DB();
}

export async function upsertVolunteerToNotion(v: {
  id: string;
  name: string | null;
  phone: string;
  barrio: string | null;
  total_obras: number;
  last_obra_at: string | null;
  notion_page_id?: string | null;
}): Promise<string | null> {
  if (!isOn()) return null;

  const properties = {
    Name: { title: [{ text: { content: v.name ?? v.phone } }] },
    Phone: { phone_number: v.phone },
    Barrio: v.barrio ? { rich_text: [{ text: { content: v.barrio } }] } : { rich_text: [] },
    "Total obras": { number: v.total_obras },
    "Last obra": v.last_obra_at ? { date: { start: v.last_obra_at.slice(0, 10) } } : { date: null },
  };

  if (v.notion_page_id) {
    const res = await fetch(`${NOTION_API}/pages/${v.notion_page_id}`, {
      method: "PATCH",
      headers: nh(),
      body: JSON.stringify({ properties }),
    });
    if (!res.ok) {
      console.error("Notion patch failed", res.status, await res.text());
      return v.notion_page_id;
    }
    return v.notion_page_id;
  }

  const res = await fetch(`${NOTION_API}/pages`, {
    method: "POST",
    headers: nh(),
    body: JSON.stringify({
      parent: { database_id: env.NOTION_VOLUNTEERS_DB() },
      properties,
    }),
  });
  if (!res.ok) {
    console.error("Notion create failed", res.status, await res.text());
    return null;
  }
  const json = await res.json();
  const pageId = json?.id ?? null;
  if (pageId) {
    await db().from("volunteers").update({ notion_page_id: pageId }).eq("id", v.id);
  }
  return pageId;
}

export async function pullObrasFromNotion(): Promise<{ pulled: number }> {
  if (!isOn() || !env.NOTION_OBRAS_DB()) return { pulled: 0 };

  const res = await fetch(`${NOTION_API}/databases/${env.NOTION_OBRAS_DB()}/query`, {
    method: "POST",
    headers: nh(),
    body: JSON.stringify({ page_size: 50 }),
  });
  if (!res.ok) {
    console.error("Notion obras query failed", res.status, await res.text());
    return { pulled: 0 };
  }
  const json = await res.json();
  const results = json?.results ?? [];
  let count = 0;
  for (const page of results) {
    const props = page.properties ?? {};
    const name = title(props.Name) ?? title(props.Nombre) ?? "Sin nombre";
    const date = props.Date?.date?.start ?? props.Fecha?.date?.start ?? null;
    if (!date) continue;
    const address = rich(props.Address) ?? rich(props.Direccion) ?? null;
    const encargadoName = rich(props["Encargado"]) ?? null;
    const encargadoPhone = props["Encargado phone"]?.phone_number ?? props["Telefono encargado"]?.phone_number ?? null;
    const whatToBring = multi(props["What to bring"]) ?? multi(props["Llevar"]) ?? [];
    const documents = multi(props["Documents"]) ?? multi(props["Documentos"]) ?? [];
    const locationLabel = rich(props["Location"]) ?? rich(props["Localidad"]) ?? null;

    await db().from("obras").upsert({
      org_id: env.ORG_ID(),
      name,
      date,
      address,
      location_label: locationLabel,
      encargado_name: encargadoName,
      encargado_phone: encargadoPhone,
      what_to_bring: whatToBring,
      documents_required: documents,
      notion_page_id: page.id,
      status: "confirmed",
    }, { onConflict: "notion_page_id" });
    count += 1;
  }
  return { pulled: count };
}

function title(prop: any): string | null {
  const arr = prop?.title;
  if (!Array.isArray(arr) || arr.length === 0) return null;
  return arr.map((t: any) => t?.plain_text ?? "").join("").trim() || null;
}
function rich(prop: any): string | null {
  const arr = prop?.rich_text;
  if (!Array.isArray(arr) || arr.length === 0) return null;
  return arr.map((t: any) => t?.plain_text ?? "").join("").trim() || null;
}
function multi(prop: any): string[] | null {
  const arr = prop?.multi_select;
  if (!Array.isArray(arr)) return null;
  return arr.map((o: any) => o?.name ?? "").filter(Boolean);
}
