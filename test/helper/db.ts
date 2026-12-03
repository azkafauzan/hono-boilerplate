import { afterEach, beforeEach } from "bun:test"
import { env } from "@/common/env"
import { db } from "@/db"
import { items } from "@/db/schema"
import { assertSafeTestDb } from "./db-guard"

export async function cleanupItems(): Promise<void> {
	assertSafeTestDb(env.NODE_ENV, env.DATABASE_URL)
	await db.delete(items)
}

export function useTestDb(): void {
	beforeEach(cleanupItems)
	afterEach(cleanupItems)
}
