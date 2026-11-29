import type { Context, ErrorHandler, NotFoundHandler } from "hono"
import { HTTPException } from "hono/http-exception"
import type { ContentfulStatusCode } from "hono/utils/http-status"
import { ZodError } from "zod"
import { AppHttpException } from "@/common/exceptions/http.exception"
import type { AppEnv } from "@/common/types"

const STATUS_LABELS: Record<number, string> = {
  400: "Bad Request",
  401: "Unauthorized",
  403: "Forbidden",
  404: "Not Found",
  409: "Conflict",
  415: "Unsupported Media Type",
  422: "Unprocessable Entity",
  429: "Too Many Requests",
  500: "Internal Server Error",
}

const PG_ERRORS: Record<string, [ContentfulStatusCode, string, string]> = {
  "23505": [409, "Conflict", "Resource already exists"],
  "23503": [400, "Bad Request", "Referenced resource does not exist"],
  "22P02": [400, "Bad Request", "Invalid input syntax"],
}

const errorCode = (e: unknown) =>
  typeof e === "object" && e !== null && "code" in e && typeof e.code === "string"
    ? e.code
    : undefined

function errorJson(
  c: Context<AppEnv>,
  status: ContentfulStatusCode,
  error: string,
  message: string,
  details?: unknown,
) {
  return c.json(
    {
      statusCode: status,
      error,
      message,
      requestId: c.get("requestId"),
      ...(details !== undefined && { details }),
    },
    status,
  )
}

export function validationErrorJson(
  c: Context<AppEnv>,
  issues: ReadonlyArray<{ path: PropertyKey[]; message: string }>,
) {
  return errorJson(
    c,
    400,
    "Bad Request",
    "Validation failed",
    issues.map((issue) => ({ path: issue.path.map(String).join("."), message: issue.message })),
  )
}

/**
 * Global exception filter (modeled after NestJS ExceptionFilter).
 * Intentionally does not log errors because @hono/structured-logger's onError hook logs them once.
 */
export function createHttpExceptionFilter(nodeEnv: string): ErrorHandler<AppEnv> {
  return (err, c) => {
    if (err instanceof AppHttpException) {
      return errorJson(c, err.status, err.errorName, err.message, err.details)
    }

    if (err instanceof HTTPException) {
      const status = err.status as ContentfulStatusCode
      const label = STATUS_LABELS[status]
      return errorJson(c, status, label ?? "HTTP Error", err.message || label || "Request failed")
    }

    if (err instanceof ZodError) {
      return validationErrorJson(c, err.issues)
    }

    // Drizzle wraps driver errors, so the pg code may sit on `cause`.
    const pgError = PG_ERRORS[errorCode(err) ?? errorCode(err.cause) ?? ""]
    if (pgError) {
      return errorJson(c, ...pgError)
    }

    const message =
      nodeEnv === "production" ? "Internal Server Error" : err.message || "Internal Server Error"
    return errorJson(c, 500, "Internal Server Error", message)
  }
}

export const notFoundFilter: NotFoundHandler<AppEnv> = (c) =>
  errorJson(c, 404, "Not Found", `Route ${c.req.method} ${c.req.path} not found`)
