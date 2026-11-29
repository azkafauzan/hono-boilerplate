import { structuredLogger } from "@hono/structured-logger"
import type { Context } from "hono"
import type { AppEnv } from "@/common/types"
import type { AppLogger } from "@/config/logger"

const requestFields = (c: Context<AppEnv>, elapsedMs: number) => ({
  method: c.req.method,
  path: c.req.path,
  status: c.res.status,
  elapsedMs: Math.round(elapsedMs * 100) / 100,
})

export function createLoggingInterceptor(rootLogger: AppLogger) {
  return structuredLogger<AppEnv, AppLogger>({
    createLogger: (c) => rootLogger.child({ requestId: c.get("requestId") }),
    skip: (c) => c.req.path === "/health",
    onResponse: (logger, c, elapsedMs) => {
      const fields = requestFields(c, elapsedMs)
      if (c.res.status >= 500) {
        logger.error(fields, "request completed")
      } else if (c.res.status >= 400) {
        logger.warn(fields, "request completed")
      } else {
        logger.info(fields, "request completed")
      }
    },
    onError: (logger, err, c, elapsedMs) => {
      const fields = requestFields(c, elapsedMs)
      if (c.res.status >= 500) {
        logger.error({ err, ...fields }, "request failed")
      } else {
        logger.warn({ err: { name: err.name, message: err.message }, ...fields }, "request failed")
      }
    },
  })
}
