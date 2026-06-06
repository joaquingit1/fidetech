# Deploy / re-deploy cheatsheet

> Full guided run:
> `pwsh ./scripts/setup.ps1 -ProjectRef <ref> -GeminiKey <key> -AdminPhone +5491155551234`

## One-time

```powershell
# 1. log in
supabase login

# 2. create the project (if you don't have one)
supabase projects create fidetech --org-id <your-org-id> --db-password <random>  --region us-east-1 --yes

# 3. link this folder
supabase link --project-ref <ref>

# 4. push schema (tables + view + cron + storage bucket + RPCs)
supabase db push

# 5. function secrets
supabase secrets set `
  KAPSO_API_KEY=<your-kapso-api-key> `
  KAPSO_PHONE_NUMBER_ID=1063903536817456 `
  GEMINI_API_KEY=<your gemini key> `
  GEMINI_MODEL=gemini-flash-latest `
  ADMIN_PHONES=+5491155551234 `
  DEMO_TOKEN=<random> `
  CRON_SECRET=<random>

# 6. point pg_cron at the functions
$base = "https://<ref>.functions.supabase.co"
"alter database postgres set ""app.functions_base"" = '$base';
 alter database postgres set ""app.cron_secret"" = '<cron-secret>';" | supabase db query
```

## Every deploy

```powershell
npm run deploy:all
```

## Register the Kapso webhook (one-time, no kapso login needed)

```powershell
$body = '{"url":"https://<ref>.functions.supabase.co/whatsapp-webhook","kind":"kapso","payload_version":"v2","events":["whatsapp.message.received"],"active":true}'
curl.exe -X POST `
  "https://api.kapso.ai/platform/v1/whatsapp/numbers/1063903536817456/webhooks" `
  -H "X-API-Key: <your-kapso-api-key>" `
  -H "Content-Type: application/json" `
  -d $body
```

(Or use `kapso whatsapp webhooks new` after `kapso login`.)

## Smoke test (all via WhatsApp from the admin phone)

```
seed
manda recordatorio mañana
¿qué llevo?
mi auto se rompió, con quién voy?
manda la foto
recomendá obras
estado
```

## Logs

```powershell
supabase functions logs whatsapp-webhook --tail
supabase functions logs send-reminders --tail
```
