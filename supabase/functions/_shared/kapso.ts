// Thin Kapso (Meta WhatsApp Cloud API via Kapso proxy) client.
// Surfaced as functions, not a class, so Deno tree-shakes nicely.
import { env } from "./env.ts";

type SendTextOpts = { to: string; body: string; previewUrl?: boolean };
type SendImageOpts = { to: string; imageUrl?: string; mediaId?: string; caption?: string };

function base(): string {
  return `${env.KAPSO_BASE_URL()}/${env.KAPSO_GRAPH_VERSION()}/${env.KAPSO_PHONE_NUMBER_ID()}`;
}

function headers(): Headers {
  const h = new Headers();
  h.set("Content-Type", "application/json");
  h.set("X-API-Key", env.KAPSO_API_KEY());
  return h;
}

async function postMessage(payload: Record<string, unknown>): Promise<{ id: string }> {
  const res = await fetch(`${base()}/messages`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Kapso send failed ${res.status}: ${text}`);
  }
  const json = await res.json();
  const id = json?.messages?.[0]?.id ?? json?.message_id ?? "";
  return { id };
}

export async function sendText(opts: SendTextOpts): Promise<{ id: string }> {
  return postMessage({
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: opts.to,
    type: "text",
    text: { preview_url: opts.previewUrl ?? true, body: opts.body },
  });
}

export async function sendImage(opts: SendImageOpts): Promise<{ id: string }> {
  const image: Record<string, unknown> = {};
  if (opts.imageUrl) image.link = opts.imageUrl;
  if (opts.mediaId) image.id = opts.mediaId;
  if (opts.caption) image.caption = opts.caption;
  return postMessage({
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: opts.to,
    type: "image",
    image,
  });
}

// vCard-style contact card for handoffs
export async function sendContactCard(opts: {
  to: string;
  name: string;
  phone: string;
  org?: string;
}): Promise<{ id: string }> {
  return postMessage({
    messaging_product: "whatsapp",
    recipient_type: "individual",
    to: opts.to,
    type: "contacts",
    contacts: [{
      name: { formatted_name: opts.name, first_name: opts.name },
      phones: [{ phone: opts.phone, type: "CELL", wa_id: opts.phone.replace(/\D/g, "") }],
      org: opts.org ? { company: opts.org } : undefined,
    }],
  });
}

// Download inbound media. Prefer the Kapso CDN URL from the webhook payload
// (kapso.media_url) when available — it's already authenticated for our key
// and avoids the meta-endpoint roundtrip that has been flaky for some media
// types. Falls back to the meta API for legacy payloads.
export async function downloadMedia(opts: { mediaId?: string; mediaUrl?: string }): Promise<{ bytes: Uint8Array; mimeType: string }> {
  let cdnUrl = opts.mediaUrl;
  let mimeType: string | undefined;

  if (!cdnUrl && opts.mediaId) {
    const metaRes = await fetch(`${env.KAPSO_BASE_URL()}/${env.KAPSO_GRAPH_VERSION()}/${opts.mediaId}`, {
      headers: headers(),
    });
    if (!metaRes.ok) throw new Error(`Kapso media meta failed ${metaRes.status}: ${await metaRes.text()}`);
    const meta = await metaRes.json();
    cdnUrl = meta.url;
    mimeType = meta.mime_type ?? undefined;
  }

  if (!cdnUrl) throw new Error("downloadMedia: no mediaUrl or mediaId");

  // Fetch with our auth header (Kapso CDN accepts it; public URLs ignore it).
  const fileRes = await fetch(cdnUrl, { headers: headers() });
  if (!fileRes.ok) throw new Error(`media download failed ${fileRes.status}: ${cdnUrl}`);
  const buf = new Uint8Array(await fileRes.arrayBuffer());
  mimeType = mimeType ?? fileRes.headers.get("content-type") ?? "image/jpeg";
  return { bytes: buf, mimeType };
}

// Verify Kapso webhook signature (HMAC-SHA256 over raw body with the shared secret).
// Kapso v2 webhooks set "X-Kapso-Signature". Meta v1 webhooks use "X-Hub-Signature-256".
export async function verifyKapsoSignature(rawBody: string, headerValue: string | null): Promise<boolean> {
  const secret = env.KAPSO_WEBHOOK_SECRET();
  if (!secret) return true; // dev mode: skip verification
  if (!headerValue) return false;
  const expected = headerValue.startsWith("sha256=") ? headerValue.slice(7) : headerValue;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(rawBody));
  const hex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return timingSafeEqual(hex, expected);
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let out = 0;
  for (let i = 0; i < a.length; i++) out |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return out === 0;
}

// Normalize Kapso v2 inbound payload (matches their `normalizeWebhook` shape closely)
export type InboundMessage = {
  whatsappMessageId: string;
  from: string;          // E.164 with leading +
  type: "text" | "image" | "audio" | "video" | "document" | "interactive" | "button" | "sticker" | "unknown";
  text?: string;
  mediaId?: string;
  mediaUrl?: string;     // Kapso v2 includes a hosted media URL
  caption?: string;
  timestamp?: number;
};

export function normalize(payload: unknown): InboundMessage[] {
  const out: InboundMessage[] = [];
  const root: any = payload;

  // Kapso v2 shape (actual, as seen on the wire):
  //   { message: {...}, conversation: {...}, is_new_conversation: bool, phone_number_id: "..." }
  if (root?.message) {
    out.push(fromMeta(root.message));
    return out;
  }

  // Legacy Kapso v1: { event: 'whatsapp.message.received', data: { message: {...} } }
  if (root?.event && root?.data?.message) {
    out.push(fromMeta(root.data.message));
    return out;
  }

  // Meta Graph direct shape: { entry: [{ changes: [{ value: { messages: [...] }}] }] }
  const entries = root?.entry ?? [];
  for (const entry of entries) {
    const changes = entry?.changes ?? [];
    for (const change of changes) {
      const messages = change?.value?.messages ?? [];
      for (const m of messages) out.push(fromMeta(m));
    }
  }
  return out;
}

function fromMeta(m: any): InboundMessage {
  const type = m.type as InboundMessage["type"];
  const base: InboundMessage = {
    whatsappMessageId: m.id ?? m.message_id ?? crypto.randomUUID(),
    from: normalizePhone(m.from ?? m.from_phone ?? m.kapso?.phone_number ?? ""),
    type: type ?? "unknown",
    timestamp: typeof m.timestamp === "string" ? Number(m.timestamp) : m.timestamp,
  };
  if (type === "text") base.text = m.text?.body ?? m.kapso?.content ?? "";
  if (type === "image") {
    base.mediaId = m.image?.id;
    base.mediaUrl = m.image?.link ?? m.kapso?.media_url;
    base.caption = m.image?.caption;
  }
  if (type === "audio") {
    base.mediaId = m.audio?.id;
    base.mediaUrl = m.audio?.link ?? m.kapso?.media_url;
    // Kapso runs Whisper for us and returns a transcript right in the payload
    base.text = m.kapso?.transcript?.text ?? "";
  }
  if (type === "sticker") {
    base.mediaId = m.sticker?.id;
    base.mediaUrl = m.sticker?.link ?? m.kapso?.media_url;
  }
  if (type === "interactive") {
    base.text = m.interactive?.button_reply?.title ?? m.interactive?.list_reply?.title ?? "";
  }
  if (type === "button") {
    base.text = m.button?.text ?? "";
  }
  return base;
}

function normalizePhone(p: string): string {
  if (!p) return p;
  let digits = p.replace(/\D/g, "");
  // Argentina mobile quirk: Meta WhatsApp Cloud API strips the "9" that comes
  // after country code 54 on inbound. We restore it so the number matches the
  // canonical E.164 form stored in `volunteers.phone` (e.g. +5491162264126).
  if (digits.startsWith("54") && !digits.startsWith("549") && (digits.length === 12 || digits.length === 13)) {
    digits = "549" + digits.slice(2);
  }
  return "+" + digits;
}
