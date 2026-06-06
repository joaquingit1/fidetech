// Validated env reader. Deno.env in Edge Functions.

function read(name: string, fallback?: string): string {
  const value = Deno.env.get(name) ?? fallback;
  if (!value) {
    throw new Error(`Missing required env var: ${name}`);
  }
  return value;
}

function optional(name: string, fallback = ""): string {
  return Deno.env.get(name) ?? fallback;
}

export const env = {
  // Kapso
  KAPSO_API_KEY: () => read("KAPSO_API_KEY"),
  KAPSO_PHONE_NUMBER_ID: () => read("KAPSO_PHONE_NUMBER_ID"),
  KAPSO_BASE_URL: () => optional("KAPSO_BASE_URL", "https://api.kapso.ai/meta/whatsapp"),
  KAPSO_GRAPH_VERSION: () => optional("KAPSO_GRAPH_VERSION", "v23.0"),
  KAPSO_WEBHOOK_SECRET: () => optional("KAPSO_WEBHOOK_SECRET"),

  // Supabase
  SUPABASE_URL: () => read("SUPABASE_URL"),
  SUPABASE_SERVICE_ROLE_KEY: () => read("SUPABASE_SERVICE_ROLE_KEY"),

  // Gemini (free-tier NLU). Primary model has the strictest quota; the
  // fallback model is hit on 429 so the bot stays responsive across spikes.
  GEMINI_API_KEY: () => read("GEMINI_API_KEY"),
  GEMINI_MODEL: () => optional("GEMINI_MODEL", "gemini-2.5-flash"),
  GEMINI_FALLBACK_MODEL: () => optional("GEMINI_FALLBACK_MODEL", "gemini-2.5-flash-lite"),

  // Comma-separated list of admin phones that can run /demo commands via chat
  ADMIN_PHONES: () => optional("ADMIN_PHONES", ""),

  // Optional phone used as the "volunteer" in the demo seed flow.
  // If unset, the seed uses the admin sender's phone.
  DEMO_VOLUNTEER_PHONE: () => optional("DEMO_VOLUNTEER_PHONE", ""),
  DEMO_VOLUNTEER_NAME: () => optional("DEMO_VOLUNTEER_NAME", "Lucía"),

  // Notion
  NOTION_API_KEY: () => optional("NOTION_API_KEY"),
  NOTION_VOLUNTEERS_DB: () => optional("NOTION_VOLUNTEERS_DB"),
  NOTION_OBRAS_DB: () => optional("NOTION_OBRAS_DB"),

  // Demo / cron
  DEMO_TOKEN: () => optional("DEMO_TOKEN", "demo"),
  CRON_SECRET: () => optional("CRON_SECRET", ""),

  // Org defaults
  ORG_ID: () => optional("ORG_ID", "00000000-0000-0000-0000-000000000001"),
  ORG_TIMEZONE: () => optional("ORG_TIMEZONE", "America/Argentina/Buenos_Aires"),
  ORG_DEFAULT_ESCALATION_PHONE: () => optional("ORG_DEFAULT_ESCALATION_PHONE", "+5491155551234"),
};
