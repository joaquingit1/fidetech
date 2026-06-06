# Setting up Notion (optional)

Fidetech runs end-to-end without Notion — Postgres is authoritative. Hooking
Notion in lets the NGO team edit volunteers / obras from a UI they already use.

## 1. Create two databases in Notion

**Volunteers** with these properties:

| Property      | Type          | Notes                       |
| ------------- | ------------- | --------------------------- |
| Name          | Title         |                             |
| Phone         | Phone number  | E.164 with leading `+`      |
| Barrio        | Rich text     |                             |
| Total obras   | Number        | filled by the bot           |
| Last obra     | Date          | filled by the bot           |

**Obras** with these properties:

| Property         | Type           |
| ---------------- | -------------- |
| Name             | Title          |
| Date             | Date           |
| Address          | Rich text      |
| Location         | Rich text      |
| Encargado        | Rich text      |
| Encargado phone  | Phone number   |
| What to bring    | Multi-select   |
| Documents        | Multi-select   |

## 2. Create a Notion integration

1. https://www.notion.so/profile/integrations → New integration.
2. Copy the secret token.
3. Share both databases with the integration (top-right `...` → Connections).

## 3. Set secrets on Supabase

```bash
supabase secrets set \
  NOTION_API_KEY=secret_xxx \
  NOTION_VOLUNTEERS_DB=<volunteers db id> \
  NOTION_OBRAS_DB=<obras db id>
```

You can find a database ID in its share URL: `notion.so/<workspace>/<32-char id>?v=...`

## 4. First sync

```bash
curl -X POST "https://<ref>.functions.supabase.co/notion-sync?direction=pull" \
  -H "x-demo-token: $DEMO_TOKEN"
```

The pg_cron job already runs this every 10 minutes.
