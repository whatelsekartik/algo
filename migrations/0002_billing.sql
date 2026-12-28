BEGIN;
-- Billing scaffold (see src/db/billing.ts). Subscriptions are written by the
-- checkout API (pending) and confirmed by provider webhooks / verification.
CREATE TABLE IF NOT EXISTS subscriptions (
 id text PRIMARY KEY,
 user_id text NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
 provider text NOT NULL,
 provider_sub_id text NOT NULL,
 plan_code text NOT NULL,
 status text NOT NULL,
 current_period_end timestamptz,
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS subscriptions_provider_sub ON subscriptions(provider_sub_id);
CREATE INDEX IF NOT EXISTS subscriptions_user ON subscriptions(user_id, updated_at);
-- Idempotency ledger for provider webhooks: event_id is the primary key, so a
-- redelivered webhook is a no-op (insert ... on conflict do nothing).
CREATE TABLE IF NOT EXISTS webhook_events (
 event_id text PRIMARY KEY,
 provider text NOT NULL,
 processed_at timestamptz NOT NULL DEFAULT now()
);
COMMIT;
