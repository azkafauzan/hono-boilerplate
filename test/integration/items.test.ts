import { describe, expect, it } from "bun:test"
import { NotFoundException } from "@/common/exceptions/http.exception"
import { DrizzleItemsRepository } from "@/modules/items/items.repository"
import { ItemsService } from "@/modules/items/items.service"
import { useTestDb } from "../helper/db"

describe("ItemsService", () => {
  const db = useTestDb()
  const service = new ItemsService(new DrizzleItemsRepository(db))

  it("creates, updates, deletes, and retrieves items", async () => {
    const created = await service.create({ name: "Mechanical Keyboard" })
    const found = await service.findById(created.id)
    expect(found.name).toBe("Mechanical Keyboard")

    const updated = await service.update(created.id, { name: "Wireless Mouse" })
    expect(updated.name).toBe("Wireless Mouse")
    expect(updated.updatedAt.getTime()).toBeGreaterThanOrEqual(created.updatedAt.getTime())

    await service.delete(created.id)
    await expect(service.findById(created.id)).rejects.toBeInstanceOf(NotFoundException)
  })

  it("allows items with duplicate names", async () => {
    const first = await service.create({ name: "USB-C Cable" })
    const second = await service.create({ name: "USB-C Cable" })

    expect(first.id).not.toBe(second.id)
    expect(await service.findAll()).toHaveLength(2)
  })

  it("throws NotFoundException for unknown item ID on get, update, and delete", async () => {
    const unknownId = crypto.randomUUID()
    await expect(service.findById(unknownId)).rejects.toBeInstanceOf(NotFoundException)
    await expect(service.update(unknownId, { name: "Ghost" })).rejects.toBeInstanceOf(
      NotFoundException,
    )
    await expect(service.delete(unknownId)).rejects.toBeInstanceOf(NotFoundException)
  })
})
