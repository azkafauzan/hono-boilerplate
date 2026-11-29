import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"
import type { AppLogger } from "@/config/logger"
import * as schema from "./schema"

export function createDb(connectionString: string, logger?: AppLogger) {
  const pool = new Pool({ connectionString })
  pool.on("error", (err) => {
    logger?.error({ err }, "Unexpected PostgreSQL pool error")
  })
  return drizzle({ client: pool, schema })
}

export type Database = ReturnType<typeof createDb>
