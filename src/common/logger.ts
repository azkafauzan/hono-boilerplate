import type { StructuredLoggerOptions } from "@hono/structured-logger"
import type { Context } from "hono"
import pino from "pino"
import env from "./env"
import type { AppEnv, AppLogger } from "./types"

export const logger = pino({
	level: env.NODE_ENV === "test" ? "silent" : env.LOG_LEVEL,
})

const requestFields = (c: Context<AppEnv>, elapsedMs: number) => ({
	method: c.req.method,
	path: c.req.path,
	status: c.res.status,
	elapsedMs: Math.round(elapsedMs * 100) / 100,
})

export const loggerOptions: StructuredLoggerOptions<AppEnv, AppLogger> = {
	createLogger: (c) => logger.child({ requestId: c.get("requestId") }),
	onResponse: (log, c, elapsedMs) => {
		const fields = requestFields(c, elapsedMs)
		if (c.res.status >= 500) return log.error(fields, "request completed")
		if (c.res.status >= 400) return log.warn(fields, "request completed")
		return log.info(fields, "request completed")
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
