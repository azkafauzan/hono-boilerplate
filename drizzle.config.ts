import { defineConfig } from "drizzle-kit"
import { parseEnv } from "./src/config/env"

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: parseEnv().DATABASE_URL,
  },
})
