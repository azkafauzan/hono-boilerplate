import { describe, expect, it } from "bun:test"
import type { ErrorResponse } from "@/common/dto/error.dto"
import type { ItemListResponse, ItemResponse } from "@/modules/items/items.dto"
import { createTestApp } from "../helper/create-test-app"
import { useTestDb } from "../helper/db"

const jsonRequest = (method: "POST" | "PATCH", body: unknown): RequestInit => ({
  method,
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(body),
})

describe("ItemsModule E2E", () => {
  const db = useTestDb()
  const app = createTestApp({ db })

  it("runs full CRUD lifecycle over HTTP", async () => {
    const createRes = await app.request(
      "/api/v1/items",
      jsonRequest("POST", { name: "  Mechanical Keyboard  " }),
    )
    expect(createRes.status).toBe(201)
    const created = (await createRes.json()) as ItemResponse
    expect(created.name).toBe("Mechanical Keyboard")
    expect(Date.parse(created.createdAt)).not.toBeNaN()
    expect(Date.parse(created.updatedAt)).not.toBeNaN()

    const listRes = await app.request("/api/v1/items")
    expect(listRes.status).toBe(200)
    const listBody = (await listRes.json()) as ItemListResponse
    expect(listBody.data).toHaveLength(1)

    const getRes = await app.request(`/api/v1/items/${created.id}`)
    expect(getRes.status).toBe(200)

    const patchRes = await app.request(
      `/api/v1/items/${created.id}`,
      jsonRequest("PATCH", { name: "Ergonomic Keyboard" }),
    )
    expect(patchRes.status).toBe(200)
    const updated = (await patchRes.json()) as ItemResponse
    expect(updated.name).toBe("Ergonomic Keyboard")

    const deleteRes = await app.request(`/api/v1/items/${created.id}`, {
      method: "DELETE",
    })
    expect(deleteRes.status).toBe(204)

    const afterDeleteRes = await app.request(`/api/v1/items/${created.id}`)
    expect(afterDeleteRes.status).toBe(404)
  })

  it("allows creating items with duplicate names", async () => {
    const first = await app.request("/api/v1/items", jsonRequest("POST", { name: "USB-C Hub" }))
    expect(first.status).toBe(201)

    const second = await app.request("/api/v1/items", jsonRequest("POST", { name: "USB-C Hub" }))
    expect(second.status).toBe(201)
  })

  it("returns 400 with details on invalid payload, empty PATCH, malformed JSON, or bad param", async () => {
    const badBodyRes = await app.request("/api/v1/items", jsonRequest("POST", { name: "   " }))
    expect(badBodyRes.status).toBe(400)
    const badBody = (await badBodyRes.json()) as ErrorResponse
    expect(badBody.statusCode).toBe(400)
    expect(badBody.details?.length).toBeGreaterThanOrEqual(1)

    const emptyPatchRes = await app.request(
      `/api/v1/items/${crypto.randomUUID()}`,
      jsonRequest("PATCH", {}),
    )
    expect(emptyPatchRes.status).toBe(400)
    const emptyPatch = (await emptyPatchRes.json()) as ErrorResponse
    expect(emptyPatch.details?.[0]?.message).toBe("At least one field must be provided")

    const malformedRes = await app.request("/api/v1/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{invalid",
    })
    expect(malformedRes.status).toBe(400)
    const malformed = (await malformedRes.json()) as ErrorResponse
    expect(malformed.error).toBe("Bad Request")

    const badParamRes = await app.request("/api/v1/items/not-a-uuid")
    expect(badParamRes.status).toBe(400)
  })
})
