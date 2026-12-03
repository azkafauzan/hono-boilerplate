import { z } from "zod"
import { parseCorsOrigin } from "./cors"

const envSchema = z.object({
	PORT: z.coerce.number().int().min(1).max(65535).default(3000),
	NODE_ENV: z
		.enum(["development", "production", "test"])
		.default("development"),
	DATABASE_URL: z.url(),
	LOG_LEVEL: z
		.enum(["debug", "error", "fatal", "info", "silent", "trace", "warn"])
		.default("info"),
	CORS_ORIGIN: z.string().transform((raw, ctx) => {
		const parsed = parseCorsOrigin(raw)
		if (parsed) return parsed
		ctx.addIssue({
			code: "custom",
			message:
				'Must be "*" or a comma-separated list of valid http(s) origins without paths',
		})
		return z.NEVER
	}),
})

export const env = envSchema.parse(process.env)
