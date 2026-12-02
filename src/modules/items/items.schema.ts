import { integer, pgTable, text } from "drizzle-orm/pg-core"
import { createInsertSchema, createUpdateSchema } from "drizzle-orm/zod"
import { z } from "zod"
import { timestamps } from "@/db/helper"

export const items = pgTable("items", {
	id: integer().primaryKey().generatedAlwaysAsIdentity(),
	name: text().notNull(),
	...timestamps,
})

const nameValidation = (value: z.ZodString) =>
	value.trim().min(3, "Name must be at least 3 characters long")

export const itemsInsertSchema = createInsertSchema(items, {
	name: nameValidation,
}).omit({ createdAt: true, updatedAt: true })

export const itemsUpdateSchema = createUpdateSchema(items, {
	name: nameValidation,
})
	.omit({ createdAt: true, updatedAt: true })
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

export type Items = typeof items.$inferSelect
export type NewItems = z.infer<typeof itemsInsertSchema>
export type UpdateItems = z.infer<typeof itemsUpdateSchema>
