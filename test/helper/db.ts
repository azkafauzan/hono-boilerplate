import { afterAll, afterEach, beforeEach } from "bun:test"
import { type Env, parseEnv } from "@/config/env"
import { createDb, type Database } from "@/db"
import { items } from "@/db/schema"

export function parseTestEnv(overrides: Record<string, string | undefined> = {}): Env {
  return parseEnv({ ...process.env, NODE_ENV: "test", ...overrides })
}

export function createTestDb(): Database {
  return createDb(parseTestEnv().DATABASE_URL)
}

export async function cleanupTestDb(db: Database): Promise<void> {
  await db.delete(items)
}

export function useTestDb(): Database {
  const db = createTestDb()
  beforeEach(() => cleanupTestDb(db))
  afterEach(() => cleanupTestDb(db))
  afterAll(() => db.$client.end())
  return db
}
