import { asc, eq } from "drizzle-orm"
import { db } from "@/db"
import { NotFoundException } from "@/errors/http.exception"
import { type Item, items, type NewItem, type UpdateItem } from "./items.schema"

const notFound = (id: number) => new NotFoundException(`Item ${id} not found`)

export const itemsService = {
	async create(data: NewItem): Promise<Item> {
		const [item] = await db.insert(items).values(data).returning()
		return item
	},
	async get(): Promise<Item[]> {
		return db.select().from(items).orderBy(asc(items.id))
	},
	async getById(id: number): Promise<Item> {
		const [item] = await db.select().from(items).where(eq(items.id, id))
		if (!item) throw notFound(id)
		return item
	},
	async update(id: number, data: UpdateItem): Promise<Item> {
		const [item] = await db
			.update(items)
			.set(data)
			.where(eq(items.id, id))
			.returning()
		if (!item) throw notFound(id)
		return item
	},
	async delete(id: number): Promise<void> {
		const [item] = await db
			.delete(items)
			.where(eq(items.id, id))
			.returning({ id: items.id })
		if (!item) throw notFound(id)
	},
}
