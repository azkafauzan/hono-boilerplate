import { integer, pgTable, text } from "drizzle-orm/pg-core"
import { createInsertSchema } from "drizzle-orm/zod"
import { z } from "zod"
import { timestamps } from "@/db/helper"

export const items = pgTable("items", {
	id: integer().primaryKey().generatedAlwaysAsIdentity(),
	name: text().notNull(),
	...timestamps,
})

export const itemsInsertSchema = createInsertSchema(items, {
	name: (value) =>
		value.trim().min(3, "Name must be at least 3 characters long"),
}).omit({ createdAt: true, updatedAt: true })

export const itemsUpdateSchema = itemsInsertSchema
	.partial()
	.refine((data) => Object.keys(data).length > 0, {
		message: "At least one field must be provided",
	})

export const itemsIdParamSchema = z.object({
	id: z
		.string()
		.regex(/^\d+$/, "ID must be a positive integer")
		.transform(Number)
		.pipe(z.number().int().positive().max(2_147_483_647)),
})

export type Item = typeof items.$inferSelect
export type NewItem = z.infer<typeof itemsInsertSchema>
export type UpdateItem = z.infer<typeof itemsUpdateSchema>
