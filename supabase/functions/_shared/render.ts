// Message templates. Keep here so copy is reviewable in one place.

type Volunteer = { name: string | null };
type Obra = {
  name: string;
  date: string;          // YYYY-MM-DD
  start_time: string;    // HH:MM:SS
  location_label: string | null;
  address: string | null;
  geo: unknown | null;
  encargado_name: string | null;
  encargado_phone: string | null;
  what_to_bring: string[];
  documents_required: string[];
  notes: string | null;
};

function firstName(v: Volunteer): string {
  return v.name?.split(" ")[0] ?? "";
}

function mapsLink(o: Obra): string {
  if (o.address) return `https://maps.google.com/?q=${encodeURIComponent(o.address)}`;
  return "https://maps.google.com";
}

function timeStr(t: string): string {
  return t.slice(0, 5); // "08:00"
}

function listLine(label: string, items: string[]): string {
  if (!items || items.length === 0) return "";
  return `${label}: ${items.join(", ")}.`;
}

export function renderDayBefore(v: Volunteer, o: Obra): string {
  const fn = firstName(v);
  const hi = fn ? `${fn}, ` : "";
  return [
    `🏠 ${hi}mañana hay obra: *${o.name}* (${timeStr(o.start_time)}).`,
    o.location_label || o.address ? `📍 ${o.location_label ?? ""}${o.location_label && o.address ? " — " : ""}${o.address ?? ""}` : "",
    `🗺 ${mapsLink(o)}`,
    listLine("🧰 Llevá", o.what_to_bring),
    listLine("📄 Documentos", o.documents_required),
    o.encargado_name && o.encargado_phone
      ? `👷 Encargado/a: ${o.encargado_name} — wa.me/${o.encargado_phone.replace(/\D/g, "")}`
      : "",
    "",
    "Si no podés ir, contestá *no puedo*. Para no recibir mensajes, *STOP*.",
  ].filter(Boolean).join("\n");
}

export function renderDayOf(v: Volunteer, o: Obra): string {
  const fn = firstName(v);
  const hi = fn ? `${fn}, ` : "";
  return [
    `🌅 ${hi}hoy a las ${timeStr(o.start_time)} arranca *${o.name}*.`,
    o.location_label || o.address ? `📍 ${o.location_label ?? ""}${o.location_label && o.address ? " — " : ""}${o.address ?? ""}` : "",
    `🗺 ${mapsLink(o)}`,
    o.encargado_name && o.encargado_phone
      ? `👷 Ante cualquier duda, ${o.encargado_name}: wa.me/${o.encargado_phone.replace(/\D/g, "")}`
      : "",
    "",
    "¡Nos vemos! 💪",
  ].filter(Boolean).join("\n");
}

export function renderPostObraPrompt(v: Volunteer, o: Obra): string {
  const fn = firstName(v);
  return [
    `¡Gracias por sumarte hoy a ${o.name}, ${fn || "voluntari@"}! 🙏`,
    "¿Querés mandar una foto del día? (opcional, te la guardamos para el resumen)",
  ].join("\n");
}

export function renderBroadcast(v: Volunteer, o: Obra): string {
  const fn = firstName(v);
  return [
    `${fn ? fn + ", " : ""}terminamos *${o.name}* 🏡✨`,
    o.location_label ? `Recién entregamos en ${o.location_label}.` : "",
    "Gracias por hacer esto posible.",
  ].filter(Boolean).join("\n");
}

export function renderRecommendation(v: Volunteer, o: Obra): string {
  const fn = firstName(v);
  return [
    `${fn ? fn + ", " : ""}tenemos otra obra cerca tuyo 📍`,
    `*${o.name}* — ${o.date}${o.location_label ? ` (${o.location_label})` : ""}.`,
    "",
    "¿Te sumás? Respondé *sí me sumo* y te apunto.",
  ].join("\n");
}

export function renderEncargadoAck(sentCount: number): string {
  return `Listo ✅ mandé la foto a ${sentCount} voluntari@${sentCount === 1 ? "" : "s"} de la obra.`;
}
