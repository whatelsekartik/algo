BEGIN;
CREATE TABLE IF NOT EXISTS activity (
 learner text NOT NULL, item text NOT NULL, value text NOT NULL,
 updated timestamp NOT NULL DEFAULT now(), PRIMARY KEY(learner,item)
);
CREATE TABLE IF NOT EXISTS profiles (
 id text PRIMARY KEY, login text NOT NULL, created timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS sessions (
 digest text PRIMARY KEY, owner text NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
 expires timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS session_owner ON sessions(owner,expires);
CREATE TABLE IF NOT EXISTS learning_entries (
 owner text NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
 kind text NOT NULL, topic text NOT NULL, variant text NOT NULL,
 value text NOT NULL CHECK (length(value)<=40000),
 updated timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(owner,kind,topic,variant)
);
CREATE INDEX IF NOT EXISTS entry_recent ON learning_entries(owner,updated);
CREATE TABLE IF NOT EXISTS learning_history (
 id text PRIMARY KEY, owner text NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
 kind text NOT NULL, topic text NOT NULL, created timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS history_recent ON learning_history(owner,created);
COMMIT;
