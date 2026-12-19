import { pgTable, text, primaryKey, timestamp } from "drizzle-orm/pg-core";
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
