# Fidetech one-shot setup.
# Run with: pwsh ./scripts/setup.ps1 -ProjectRef <ref> -GeminiKey <key> -AdminPhone +5491155551234
param(
  [Parameter(Mandatory=$true)] [string] $ProjectRef,
  [Parameter(Mandatory=$true)] [string] $GeminiKey,
  [Parameter(Mandatory=$true)] [string] $AdminPhone,
  [Parameter(Mandatory=$true)]  [string] $KapsoApiKey,
  [Parameter(Mandatory=$false)] [string] $KapsoPhoneNumberId = "1063903536817456",
  [Parameter(Mandatory=$false)] [string] $NotionKey = "",
  [Parameter(Mandatory=$false)] [string] $NotionVolunteersDb = "",
  [Parameter(Mandatory=$false)] [string] $NotionObrasDb = "",
  [Parameter(Mandatory=$false)] [string] $DemoToken = "",
  [Parameter(Mandatory=$false)] [string] $CronSecret = ""
)

$ErrorActionPreference = "Stop"

if (-not $DemoToken)  { $DemoToken  = -join ((48..57 + 65..90 + 97..122) | Get-Random -Count 24 | ForEach-Object {[char]$_}) }
if (-not $CronSecret) { $CronSecret = -join ((48..57 + 65..90 + 97..122) | Get-Random -Count 32 | ForEach-Object {[char]$_}) }

Write-Host "→ supabase link --project-ref $ProjectRef"
supabase link --project-ref $ProjectRef

Write-Host "→ supabase db push"
supabase db push

Write-Host "→ setting function secrets"
$secrets = @(
  "KAPSO_API_KEY=$KapsoApiKey",
  "KAPSO_PHONE_NUMBER_ID=$KapsoPhoneNumberId",
  "KAPSO_BASE_URL=https://api.kapso.ai/meta/whatsapp",
  "KAPSO_GRAPH_VERSION=v23.0",
  "GEMINI_API_KEY=$GeminiKey",
  "GEMINI_MODEL=gemini-flash-latest",
  "NOTION_API_KEY=$NotionKey",
  "NOTION_VOLUNTEERS_DB=$NotionVolunteersDb",
  "NOTION_OBRAS_DB=$NotionObrasDb",
  "ADMIN_PHONES=$AdminPhone",
  "DEMO_TOKEN=$DemoToken",
  "CRON_SECRET=$CronSecret",
  "ORG_ID=00000000-0000-0000-0000-000000000001",
  "ORG_TIMEZONE=America/Argentina/Buenos_Aires",
  "ORG_DEFAULT_ESCALATION_PHONE=$AdminPhone"
)
supabase secrets set @secrets

Write-Host "→ deploying functions"
supabase functions deploy whatsapp-webhook --no-verify-jwt
supabase functions deploy send-reminders
supabase functions deploy recommend-obras
supabase functions deploy notion-sync
supabase functions deploy demo-control --no-verify-jwt

Write-Host "→ configuring pg_cron base URL + secret"
$sql = "alter database postgres set ""app.functions_base"" = 'https://$ProjectRef.functions.supabase.co'; alter database postgres set ""app.cron_secret"" = '$CronSecret';"
$sql | supabase db query

$webhookUrl = "https://$ProjectRef.functions.supabase.co/whatsapp-webhook"
Write-Host ""
Write-Host "→ registering Kapso webhook → $webhookUrl"
$body = @{
  url = $webhookUrl
  kind = "kapso"
  payload_version = "v2"
  active = $true
  events = @("whatsapp.message.received")
} | ConvertTo-Json
$response = curl.exe -sS -X POST `
  "https://api.kapso.ai/platform/v1/whatsapp/numbers/$KapsoPhoneNumberId/webhooks" `
  -H "X-API-Key: $KapsoApiKey" `
  -H "Content-Type: application/json" `
  -d $body
Write-Host $response

Write-Host ""
Write-Host "✅ Backend live."
Write-Host ""
Write-Host "Probá ahora desde WhatsApp (al número conectado):"
Write-Host "  1) Mandá *hola* desde un número nuevo → te onboardea."
Write-Host "  2) Desde $AdminPhone mandá *seed* → carga datos demo."
Write-Host "  3) Desde $AdminPhone mandá *manda recordatorio mañana* → te llega el recordatorio."
Write-Host "  4) Después *manda la foto* y *recomendá obras*."
