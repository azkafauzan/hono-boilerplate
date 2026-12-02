import type { Logger } from "pino"

export type AppLogger = Logger

export type AppEnv = {
	Variables: {
		requestId: string
		logger: AppLogger
	}
}
