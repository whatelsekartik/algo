BEGIN;
-- Shareable replays (see src/app/replay-model.ts). A replay is a bounded
-- snapshot — kind/target/title/code/input/stats — that /replay/[id]
-- re-executes in the sandbox; no trace events are stored. user_id is
-- nullable: anonymous shares are welcome, signed-in shares attribute.
CREATE TABLE IF NOT EXISTS replays (
 id text PRIMARY KEY,
 kind text NOT NULL,
 target_id text NOT NULL,
 title text NOT NULL,
 code_snapshot text NOT NULL,
 input_json text NOT NULL,
 stats_json text NOT NULL,
 user_id text REFERENCES profiles(id) ON DELETE SET NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS replays_created ON replays(created_at);
COMMIT;
