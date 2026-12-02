import type { ContentfulStatusCode } from "hono/utils/http-status"

type PgErrorResponse = {
	status: ContentfulStatusCode
	message: string
}

const PG_ERRORS: Record<string, PgErrorResponse> = {
	"23505": { status: 409, message: "Resource already exists" },
	"23503": { status: 400, message: "Referenced resource does not exist" },
	"22P02": { status: 400, message: "Invalid input syntax" },
	"22003": { status: 400, message: "Numeric value out of range" },
}

const getErrorCode = (error: unknown): string | undefined =>
	typeof error === "object" &&
	error !== null &&
	"code" in error &&
	typeof error.code === "string"
		? error.code
		: undefined

export const mapPgError = (err: Error): PgErrorResponse | undefined => {
	const code = getErrorCode(err) ?? getErrorCode(err.cause)
	return code ? PG_ERRORS[code] : undefined
}
