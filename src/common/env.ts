import { z } from "zod"

const envSchema = z.object({
	PORT: z.coerce.number().int().min(1).max(65535).default(3000),
	NODE_ENV: z
		.enum(["development", "production", "test"])
		.default("development"),
	DATABASE_URL: z.url(),
	LOG_LEVEL: z
		.enum(["debug", "error", "fatal", "info", "silent", "trace", "warn"])
		.default("info"),
	CORS_ORIGIN: z.string().trim().min(1),
})

const parse = envSchema.safeParse(process.env)

if (!parse.success) {
	const details = parse.error.issues
		.map((issue) => `${issue.path.join(".")}: ${issue.message}`)
		.join("; ")
	throw new Error(`Invalid environment configuration: ${details}`)
}

const env = parse.data

export default env
