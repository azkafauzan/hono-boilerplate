import type { ErrorHandler, NotFoundHandler } from "hono"
import { HTTPException } from "hono/http-exception"
import type { ContentfulStatusCode } from "hono/utils/http-status"
import { ZodError } from "zod"
import { env } from "@/common/env"
import type { AppEnv } from "@/common/types"
import { mapPgError } from "./pg.error"

export const notFoundHandler: NotFoundHandler<AppEnv> = (c) => {
	return c.json(
		{
			error: `Route ${c.req.method} ${c.req.path} not found`,
			requestId: c.get("requestId"),
		},
		404,
	)
}

export const errorHandler: ErrorHandler<AppEnv> = (err, c) => {
	const requestId = c.get("requestId")
	let status: ContentfulStatusCode = 500
	let error =
		env.NODE_ENV === "production"
			? "Internal Server Error"
			: err.message || "Internal Server Error"
	let issues: { path: string; message: string }[] | undefined

	if (err instanceof HTTPException) {
		status = err.status as ContentfulStatusCode
		error = err.message || "Request failed"
	} else if (err instanceof ZodError) {
		status = 400
		error = "Validation failed"
		issues = err.issues.map((issue) => ({
			path: issue.path.map(String).join("."),
			message: issue.message,
		}))
	} else {
		const pgError = mapPgError(err)
		if (pgError) {
			status = pgError.status
			error = pgError.message
		}
	}

	return c.json({ error, ...(issues && { issues }), requestId }, status)
}
