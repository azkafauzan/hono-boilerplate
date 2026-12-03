import { structuredLogger } from "@hono/structured-logger"
import { sql } from "drizzle-orm"
import { Hono } from "hono"
import { bodyLimit } from "hono/body-limit"
import { cors } from "hono/cors"
import { requestId } from "hono/request-id"
import { secureHeaders } from "hono/secure-headers"
import { env } from "@/common/env"
import { loggerOptions } from "@/common/logger"
import type { AppEnv } from "@/common/types"
import { db } from "@/db"
import { errorHandler, notFoundHandler } from "@/errors/error-handler"
import {
	PayloadTooLargeException,
	ServiceUnavailableException,
} from "@/errors/http.exception"
import itemsController from "@/modules/items/items.controller"

const app = new Hono<AppEnv>()

app.use("*", secureHeaders())
app.use("*", cors({ origin: env.CORS_ORIGIN }))
app.use("*", requestId())
app.use("*", structuredLogger(loggerOptions))
app.use(
	"*",
	bodyLimit({
		maxSize: 1024 * 1024,
		onError: () => {
			throw new PayloadTooLargeException()
		},
	}),
)

app.get("/", (c) => c.text("Hello Hono!"))
app.get("/health", (c) => c.json({ status: "ok" }, 200))
app.get("/ready", async (c) => {
	try {
		await db.execute(sql`select 1`)
		return c.json({ status: "ok" }, 200)
	} catch (err) {
		c.get("logger").error({ err }, "Readiness check failed")
		throw new ServiceUnavailableException("Database unavailable")
	}
})

app.route("/items", itemsController)

app.notFound(notFoundHandler)
app.onError(errorHandler)

export default app
