import { asc, eq } from "drizzle-orm"
import { HTTPException } from "hono/http-exception"
import { db } from "@/db"
import {
	type Items,
	items,
	type NewItems,
	type UpdateItems,
} from "./items.schema"

export const itemsService = {
	async create(request: NewItems): Promise<Items> {
		const [item] = await db.insert(items).values(request).returning()
		if (!item) {
			throw new HTTPException(500, { message: "Failed to create item" })
		}
		return item
	},
	async get(): Promise<Items[]> {
		return db.select().from(items).orderBy(asc(items.id))
	},
	async getById(id: number): Promise<Items> {
		const [item] = await db.select().from(items).where(eq(items.id, id))
		if (!item) {
			throw new HTTPException(404, { message: `Item ${id} not found` })
		}
		return item
	},
	async update(id: number, request: UpdateItems): Promise<Items> {
		const [item] = await db
			.update(items)
			.set(request)
			.where(eq(items.id, id))
			.returning()
		if (!item) {
			throw new HTTPException(404, { message: `Item ${id} not found` })
		}
		return item
	},
	async delete(id: number): Promise<void> {
		const [item] = await db
			.delete(items)
			.where(eq(items.id, id))
			.returning({ id: items.id })
		if (!item) {
			throw new HTTPException(404, { message: `Item ${id} not found` })
		}
	},
}
