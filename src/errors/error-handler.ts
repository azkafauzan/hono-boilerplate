import type { ErrorHandler, NotFoundHandler } from "hono"
import { HTTPException } from "hono/http-exception"
import type { ContentfulStatusCode } from "hono/utils/http-status"
import { ZodError } from "zod"
import env from "@/common/env"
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

	if (err instanceof HTTPException) {
		return c.json(
			{
				error: err.message || "Request failed",
				requestId,
			},
			err.status as ContentfulStatusCode,
		)
	}

	if (err instanceof ZodError) {
		return c.json(
			{
				error: "Validation failed",
				issues: err.issues.map((issue) => ({
					path: issue.path.map(String).join("."),
					message: issue.message,
				})),
				requestId,
			},
			400,
		)
	}

	const pgError = mapPgError(err)
	if (pgError) {
		return c.json(
			{
				error: pgError.message,
				requestId,
			},
			pgError.status,
		)
	}

	const message =
		env.NODE_ENV === "production"
			? "Internal Server Error"
			: err.message || "Internal Server Error"

	return c.json(
		{
			error: message,
			requestId,
		},
		500,
	)
}
