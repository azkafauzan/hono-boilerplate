import { Hono } from "hono"
import type { AppEnv } from "@/common/types"
import { validator } from "@/common/validator"
import {
	itemsIdParamSchema,
	itemsInsertSchema,
	itemsUpdateSchema,
} from "./items.schema"
import { itemsService } from "./items.service"

const app = new Hono<AppEnv>()

app.post("/", validator("json", itemsInsertSchema), async (c) => {
	const body = c.req.valid("json")
	const item = await itemsService.create(body)
	return c.json(item, 201)
})

app.get("/", async (c) => {
	const data = await itemsService.get()
	return c.json(data, 200)
})

app.get("/:id", validator("param", itemsIdParamSchema), async (c) => {
	const { id } = c.req.valid("param")
	const item = await itemsService.getById(id)
	return c.json(item, 200)
})

app.patch(
	"/:id",
	validator("param", itemsIdParamSchema),
	validator("json", itemsUpdateSchema),
	async (c) => {
		const { id } = c.req.valid("param")
		const body = c.req.valid("json")
		const item = await itemsService.update(id, body)
		return c.json(item, 200)
	},
)

app.delete("/:id", validator("param", itemsIdParamSchema), async (c) => {
	const { id } = c.req.valid("param")
	await itemsService.delete(id)
	return c.body(null, 204)
})

export default app
