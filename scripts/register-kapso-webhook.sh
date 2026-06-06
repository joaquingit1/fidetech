#!/usr/bin/env bash
# Register (or re-register) the Kapso webhook that points at the deployed
# whatsapp-webhook function. Run after you've deployed functions.
#
# Usage:
#   PROJECT_REF=xyz ./scripts/register-kapso-webhook.sh
set -euo pipefail

: "${PROJECT_REF:?set PROJECT_REF=<your-supabase-project-ref>}"
: "${KAPSO_PHONE_NUMBER_ID:=1063903536817456}"
WEBHOOK_URL="https://$PROJECT_REF.functions.supabase.co/whatsapp-webhook"

echo "→ deleting any existing whatsapp.message.received webhooks for this number"
kapso whatsapp webhooks list \
  --phone-number-id "$KAPSO_PHONE_NUMBER_ID" \
  --output json \
  | jq -r '.[] | select(.events|index("whatsapp.message.received")) | .id' \
  | while read -r id; do
      [ -n "$id" ] && kapso whatsapp webhooks delete --id "$id" || true
    done

echo "→ creating new webhook → $WEBHOOK_URL"
kapso whatsapp webhooks new \
  --phone-number-id "$KAPSO_PHONE_NUMBER_ID" \
  --url "$WEBHOOK_URL" \
  --event whatsapp.message.received \
  --kind kapso \
  --active \
  --payload-version v2

echo "✓ webhook registered. Send a WhatsApp message to confirm."
