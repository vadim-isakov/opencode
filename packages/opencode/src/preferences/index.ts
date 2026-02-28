import { Database, eq } from "@/storage/db"
import { UserPreferencesTable } from "./preferences.sql"
import { Log } from "@/util/log"

const log = Log.create({ service: "preferences" })

export namespace Preferences {
  export function get<T = unknown>(key: string): T | null {
    const rows = Database.use((db) =>
      db.select().from(UserPreferencesTable).where(eq(UserPreferencesTable.key, key)).all(),
    )
    if (rows.length === 0) return null
    try {
      return JSON.parse(rows[0].value) as T
    } catch {
      return null
    }
  }

  export function set<T>(key: string, value: T): void {
    const json = JSON.stringify(value)
    Database.use((db) =>
      db
        .insert(UserPreferencesTable)
        .values({ key, value: json })
        .onConflictDoUpdate({
          target: UserPreferencesTable.key,
          set: { value: json },
        })
        .run(),
    )
    log.debug("preference saved", { key })
  }

  export function getAll(): Record<string, unknown> {
    const rows = Database.use((db) => db.select().from(UserPreferencesTable).all())
    const result: Record<string, unknown> = {}
    for (const row of rows) {
      try {
        result[row.key] = JSON.parse(row.value)
      } catch {
        result[row.key] = row.value
      }
    }
    return result
  }

  export function merge<T extends Record<string, unknown>>(key: string, value: T): T {
    const existing = get<T>(key)
    const merged = { ...(existing ?? {}), ...value } as T
    set(key, merged)
    return merged
  }

  export function remove(key: string): void {
    Database.use((db) => db.delete(UserPreferencesTable).where(eq(UserPreferencesTable.key, key)).run())
    log.debug("preference removed", { key })
  }
}
