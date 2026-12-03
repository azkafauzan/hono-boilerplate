import app from "@/app"
import { env } from "@/common/env"

export default {
	port: env.PORT,
	fetch: app.fetch,
}
