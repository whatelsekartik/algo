import {
  pgTable,
  index,
  uniqueIndex,
  text,
  primaryKey,
  timestamp,
} from "drizzle-orm/pg-core";
export const activity = pgTable(
  "activity",
  {
    learner: text().notNull(),
    item: text().notNull(),
    value: text().notNull(),
    updated: timestamp().defaultNow().notNull(),
  },
  (t) => [primaryKey({ columns: [t.learner, t.item] })],
);

export const profiles = pgTable("profiles", {
  id: text().primaryKey(),
  login: text().notNull(),
  created: timestamp({ withTimezone: true }).defaultNow().notNull(),
});
export const sessions = pgTable(
  "sessions",
  {
    digest: text().primaryKey(),
    owner: text()
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    expires: timestamp({ withTimezone: true }).notNull(),
  },
  (t) => [index("session_owner").on(t.owner, t.expires)],
);
export const entries = pgTable(
  "learning_entries",
  {
    owner: text()
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    kind: text().notNull(),
    topic: text().notNull(),
    variant: text().notNull(),
    value: text().notNull(),
    updated: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    primaryKey({ columns: [t.owner, t.kind, t.topic, t.variant] }),
    index("entry_recent").on(t.owner, t.updated),
  ],
);
export const history = pgTable(
  "learning_history",
  {
    id: text().primaryKey(),
    owner: text()
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    kind: text().notNull(),
    topic: text().notNull(),
    created: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("history_recent").on(t.owner, t.created)],
);
export const subscriptions = pgTable(
  "subscriptions",
  {
    id: text().primaryKey(),
    userId: text()
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    provider: text().notNull(),
    providerSubId: text().notNull(),
    planCode: text().notNull(),
    status: text().notNull(),
    currentPeriodEnd: timestamp({ withTimezone: true }),
    updatedAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    uniqueIndex("subscriptions_provider_sub").on(t.providerSubId),
    index("subscriptions_user").on(t.userId, t.updatedAt),
  ],
);
export const replays = pgTable(
  "replays",
  {
    id: text().primaryKey(),
    kind: text().notNull(),
    targetId: text().notNull(),
    title: text().notNull(),
    codeSnapshot: text().notNull(),
    inputJson: text().notNull(),
    statsJson: text().notNull(),
    userId: text().references(() => profiles.id, { onDelete: "set null" }),
    createdAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("replays_created").on(t.createdAt)],
);
export const webhookEvents = pgTable("webhook_events", {
  eventId: text().primaryKey(),
  provider: text().notNull(),
  processedAt: timestamp({ withTimezone: true }).defaultNow().notNull(),
});
