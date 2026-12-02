import { describe, expect, it } from "bun:test"
import { HTTPException } from "hono/http-exception"
import {
	itemsIdParamSchema,
	itemsInsertSchema,
	itemsUpdateSchema,
} from "@/modules/items/items.schema"
import { itemsService } from "@/modules/items/items.service"
import { useTestDb } from "../helper/db"

describe("items schemas", () => {
	describe("itemsInsertSchema", () => {
		it("accepts a valid name and trims surrounding whitespace", () => {
			const result = itemsInsertSchema.safeParse({
				name: "  Mechanical Keyboard  ",
			})
			expect(result.success).toBe(true)
			if (result.success) {
				expect(result.data).toEqual({ name: "Mechanical Keyboard" })
			}
		})

		it("rejects names shorter than 3 characters including whitespace-only", () => {
			expect(itemsInsertSchema.safeParse({ name: "ab" }).success).toBe(false)
			expect(itemsInsertSchema.safeParse({ name: "   " }).success).toBe(false)
			expect(itemsInsertSchema.safeParse({ name: "  a " }).success).toBe(false)
		})

		it("strips createdAt and updatedAt from parsed output", () => {
			const result = itemsInsertSchema.safeParse({
				name: "Keyboard",
				createdAt: new Date("2020-01-01T00:00:00.000Z"),
				updatedAt: new Date("2020-01-01T00:00:00.000Z"),
			})
			expect(result.success).toBe(true)
			if (result.success) {
				expect(result.data).toEqual({ name: "Keyboard" })
			}
		})
	})

	describe("itemsUpdateSchema", () => {
		it("accepts a valid name and trims whitespace", () => {
			const result = itemsUpdateSchema.safeParse({ name: "  New Name  " })
			expect(result.success).toBe(true)
			if (result.success) {
				expect(result.data).toEqual({ name: "New Name" })
			}
		})

		it("rejects an empty object", () => {
			const result = itemsUpdateSchema.safeParse({})
			expect(result.success).toBe(false)
		})

		it("rejects names shorter than 3 characters", () => {
			expect(itemsUpdateSchema.safeParse({ name: "ab" }).success).toBe(false)
			expect(itemsUpdateSchema.safeParse({ name: "   " }).success).toBe(false)
		})
	})

	describe("itemsIdParamSchema", () => {
		it("parses positive integers", () => {
			expect(itemsIdParamSchema.safeParse({ id: "1" })).toEqual({
				success: true,
				data: { id: 1 },
			})
			expect(itemsIdParamSchema.safeParse({ id: "42" })).toEqual({
				success: true,
				data: { id: 42 },
			})
		})

		it("rejects zero, negative, non-numeric, float, scientific, and int32 overflow values", () => {
			for (const bad of ["0", "-1", "abc", "1.5", "1e2", "2147483648"]) {
				expect(itemsIdParamSchema.safeParse({ id: bad }).success).toBe(false)
			}
		})
	})
})

describe("itemsService", () => {
	useTestDb()

	it("creates and returns a single item object", async () => {
		const created = await itemsService.create({ name: "Desk Mat" })

		expect(typeof created.id).toBe("number")
		expect(created.name).toBe("Desk Mat")
		expect(created.createdAt).toBeInstanceOf(Date)
		expect(created.updatedAt).toBeInstanceOf(Date)
	})

	it("returns all items ordered ascending by id", async () => {
		const first = await itemsService.create({ name: "First Item" })
		const second = await itemsService.create({ name: "Second Item" })

		const all = await itemsService.get()
		expect(all.map((item) => item.id)).toEqual([first.id, second.id])
		expect(all.map((item) => item.name)).toEqual(["First Item", "Second Item"])
	})

	it("gets an item by id and throws 404 when not found", async () => {
		const created = await itemsService.create({ name: "Mouse" })
		const found = await itemsService.getById(created.id)
		expect(found.id).toBe(created.id)
		expect(found.name).toBe("Mouse")

		try {
			await itemsService.getById(999_999)
			expect.unreachable("Expected getById to throw")
		} catch (err) {
			expect(err).toBeInstanceOf(HTTPException)
			expect((err as HTTPException).status).toBe(404)
		}
	})

	it("updates an item and throws 404 when not found", async () => {
		const created = await itemsService.create({ name: "Old Name" })
		const updated = await itemsService.update(created.id, {
			name: "Updated Name",
		})
		expect(updated.id).toBe(created.id)
		expect(updated.name).toBe("Updated Name")

		try {
			await itemsService.update(999_999, { name: "Missing" })
			expect.unreachable("Expected update to throw")
		} catch (err) {
			expect(err).toBeInstanceOf(HTTPException)
			expect((err as HTTPException).status).toBe(404)
		}
	})

	it("deletes an item and throws 404 when not found", async () => {
		const created = await itemsService.create({ name: "Temp Item" })
		await itemsService.delete(created.id)

		try {
			await itemsService.getById(created.id)
			expect.unreachable("Expected getById after delete to throw")
		} catch (err) {
			expect(err).toBeInstanceOf(HTTPException)
			expect((err as HTTPException).status).toBe(404)
		}

		try {
			await itemsService.delete(created.id)
			expect.unreachable("Expected second delete to throw")
		} catch (err) {
			expect(err).toBeInstanceOf(HTTPException)
			expect((err as HTTPException).status).toBe(404)
		}
	})
})
