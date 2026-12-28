import {
  pgTable,
  index,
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
