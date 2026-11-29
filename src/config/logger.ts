import pino, { type Logger } from "pino"
import type { Env } from "./env"

export type AppLogger = Logger

export function createLogger(env: Pick<Env, "LOG_LEVEL" | "NODE_ENV">): AppLogger {
  return pino({ level: env.NODE_ENV === "test" ? "silent" : env.LOG_LEVEL })
}
