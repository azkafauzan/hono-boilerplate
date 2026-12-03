import type { StructuredLoggerOptions } from "@hono/structured-logger"
import type { Context } from "hono"
import pino, { type Logger } from "pino"
import { env } from "./env"
import type { AppEnv } from "./types"

export const logger = pino({
	level: env.NODE_ENV === "test" ? "silent" : env.LOG_LEVEL,
})

const requestFields = (c: Context<AppEnv>, elapsedMs: number) => ({
	method: c.req.method,
	path: c.req.path,
	status: c.res.status,
	elapsedMs: Math.round(elapsedMs * 100) / 100,
})

export const loggerOptions: StructuredLoggerOptions<AppEnv, Logger> = {
	createLogger: (c) => logger.child({ requestId: c.get("requestId") }),
	onResponse: (log, c, elapsedMs) => {
		const level =
			c.res.status >= 500 ? "error" : c.res.status >= 400 ? "warn" : "info"
		log[level](requestFields(c, elapsedMs), "request completed")
	},
	onError: (log, err, c, elapsedMs) => {
		const fields = requestFields(c, elapsedMs)
		if (c.res.status >= 500)
			return log.error({ err, ...fields }, "request failed")
		return log.warn(
			{ err: { name: err.name, message: err.message }, ...fields },
			"request failed",
		)
	},
}
