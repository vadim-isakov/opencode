import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core"
import { Timestamps } from "@/storage/schema.sql"

export const UserPreferencesTable = sqliteTable(
  "user_preferences",
  {
    key: text().primaryKey(),
    value: text().notNull().default("{}"),
    ...Timestamps,
  },
  (table) => [index("user_preferences_key_idx").on(table.key)],
)

export type UserPreferencesRow = typeof UserPreferencesTable.$inferSelect
export type UserPreferencesInsert = typeof UserPreferencesTable.$inferInsert
