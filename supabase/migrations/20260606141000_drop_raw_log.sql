-- The webhook_raw_log table was a temporary debug capture used while we were
-- stabilising the Kapso signature + payload-shape gotchas. The webhook no
-- longer writes to it. Drop it to keep the schema clean.
drop table if exists webhook_raw_log;
