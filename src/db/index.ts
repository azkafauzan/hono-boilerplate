import { drizzle } from "drizzle-orm/node-postgres"
import { Pool } from "pg"
import { env } from "@/common/env"
import { logger } from "@/common/logger"

const pool = new Pool({
	connectionString: env.DATABASE_URL,
	allowExitOnIdle: env.NODE_ENV === "test",
	connectionTimeoutMillis: 5_000,
})
pool.on("error", (err) => {
	logger.error({ err }, "Unexpected PostgreSQL pool error")
})
export const db = drizzle({ client: pool })
