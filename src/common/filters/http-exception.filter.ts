import type { Context, ErrorHandler, NotFoundHandler } from "hono"
import { HTTPException } from "hono/http-exception"
import type { ContentfulStatusCode } from "hono/utils/http-status"
import { ZodError } from "zod"
import {
  AppHttpException,
  getHttpStatusLabel,
  HTTP_STATUS_LABELS,
} from "@/common/exceptions/http.exception"
import type { AppEnv } from "@/common/types"
import type { Env } from "@/config/env"

const PG_ERRORS = new Map<string, readonly [ContentfulStatusCode, string]>([
  ["23505", [409, "Resource already exists"]],
  ["23503", [400, "Referenced resource does not exist"]],
  ["22P02", [400, "Invalid input syntax"]],
])

const errorCode = (e: unknown) =>
  typeof e === "object" && e !== null && "code" in e && typeof e.code === "string"
    ? e.code
    : undefined

function errorJson(
  c: Context<AppEnv>,
  status: ContentfulStatusCode,
  message: string,
  details?: unknown,
) {
  return c.json(
    {
      statusCode: status,
      error: getHttpStatusLabel(status),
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
    "Validation failed",
    issues.map((issue) => ({ path: issue.path.map(String).join("."), message: issue.message })),
  )
}

/**
 * Global exception filter (modeled after NestJS ExceptionFilter).
 * Intentionally does not log errors because @hono/structured-logger's onError hook logs them once.
 */
export function createHttpExceptionFilter(nodeEnv: Env["NODE_ENV"]): ErrorHandler<AppEnv> {
  return (err, c) => {
    if (err instanceof AppHttpException) {
      return errorJson(c, err.status, err.message, err.details)
    }

    if (err instanceof HTTPException) {
      const status = err.status as ContentfulStatusCode
      return errorJson(c, status, err.message || HTTP_STATUS_LABELS.get(status) || "Request failed")
    }

    if (err instanceof ZodError) {
      return validationErrorJson(c, err.issues)
    }

    // Drizzle wraps driver errors, so the pg code may sit on `cause`.
    const pgError = PG_ERRORS.get(errorCode(err) ?? "") ?? PG_ERRORS.get(errorCode(err.cause) ?? "")
    if (pgError) {
      return errorJson(c, ...pgError)
    }

    const message =
      nodeEnv === "production" ? "Internal Server Error" : err.message || "Internal Server Error"
    return errorJson(c, 500, message)
  }
}

export const notFoundFilter: NotFoundHandler<AppEnv> = (c) =>
  errorJson(c, 404, `Route ${c.req.method} ${c.req.path} not found`)
