import { zValidator } from "@hono/zod-validator"
import { Hono } from "hono"
import type { AppEnv } from "@/common/types"
import { validationHook } from "@/common/validator"
import {
	itemsIdParamSchema,
	itemsInsertSchema,
	itemsUpdateSchema,
} from "./items.schema"
import { itemsService } from "./items.service"

const app = new Hono<AppEnv>()

app.post(
	"/",
	zValidator("json", itemsInsertSchema, validationHook),
	async (c) => {
		const body = c.req.valid("json")
		const item = await itemsService.create(body)
		return c.json(item, 201)
	},
)

app.get("/", async (c) => {
	const data = await itemsService.get()
	return c.json(data, 200)
})

app.get(
	"/:id",
	zValidator("param", itemsIdParamSchema, validationHook),
	async (c) => {
		const { id } = c.req.valid("param")
		const item = await itemsService.getById(id)
		return c.json(item, 200)
	},
)

app.patch(
	"/:id",
	zValidator("param", itemsIdParamSchema, validationHook),
	zValidator("json", itemsUpdateSchema, validationHook),
	async (c) => {
		const { id } = c.req.valid("param")
		const body = c.req.valid("json")
		const item = await itemsService.update(id, body)
		return c.json(item, 200)
	},
)

app.delete(
	"/:id",
	zValidator("param", itemsIdParamSchema, validationHook),
	async (c) => {
		const { id } = c.req.valid("param")
		await itemsService.delete(id)
		return c.body(null, 204)
	},
)

export default app
