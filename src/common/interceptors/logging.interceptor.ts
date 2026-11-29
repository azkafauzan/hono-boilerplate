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
      logger.info(requestFields(c, elapsedMs), "request completed")
    },
    onError: (logger, err, c, elapsedMs) => {
      logger.error({ err, ...requestFields(c, elapsedMs) }, "request failed")
    },
  })
}
