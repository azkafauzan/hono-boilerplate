import { describe, expect, it } from "bun:test"
import app from "@/app"
import { useTestDb } from "../helper/db"

describe("app basics & error handling", () => {
	it("returns Hello Hono! with x-request-id header on GET /", async () => {
		const res = await app.request("/")
		expect(res.status).toBe(200)
		expect(await res.text()).toBe("Hello Hono!")
		expect(res.headers.get("x-request-id")).toBeTruthy()
	})

	it("returns 200 JSON on GET /health", async () => {
		const res = await app.request("/health")
		expect(res.status).toBe(200)
		expect(await res.json()).toEqual({ status: "ok" })
		expect(res.headers.get("x-request-id")).toBeTruthy()
	})

	it("returns 413 JSON when request body exceeds 1 MiB", async () => {
		const res = await app.request("/items", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ name: "a".repeat(1024 * 1024 + 1) }),
		})
		expect(res.status).toBe(413)
		expect(await res.json()).toEqual({
			error: "Payload Too Large",
			requestId: expect.any(String),
		})
	})

	it("returns 404 JSON on unknown route", async () => {
		const res = await app.request("/does-not-exist")
		expect(res.status).toBe(404)
		const body = await res.json()
		expect(body).toEqual({
			error: "Route GET /does-not-exist not found",
			requestId: expect.any(String),
		})
	})

	it("returns 400 JSON with issues on POST /items validation failure", async () => {
		const res = await app.request("/items", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ name: "ab" }),
		})
		expect(res.status).toBe(400)
		const body = await res.json()
		expect(body).toEqual({
			error: "Validation failed",
			issues: [
				{
					path: "name",
					message: "Name must be at least 3 characters long",
				},
			],
			requestId: expect.any(String),
		})
	})

	it("returns 400 JSON on malformed JSON body", async () => {
		const res = await app.request("/items", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: "{bad",
		})
		expect(res.status).toBe(400)
		const body = await res.json()
		expect(body).toEqual({
			error: "Malformed JSON in request body",
			requestId: expect.any(String),
		})
	})

	it("returns 400 JSON on invalid :id param across item routes", async () => {
		for (const req of [
			app.request("/items/abc"),
			app.request("/items/0"),
			app.request("/items/abc", {
				method: "PATCH",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ name: "Valid Name" }),
			}),
			app.request("/items/abc", { method: "DELETE" }),
		]) {
			const res = await req
			expect(res.status).toBe(400)
			const body = await res.json()
			expect(body.error).toBe("Validation failed")
			expect(body.requestId).toEqual(expect.any(String))
		}
	})
})

describe("items CRUD e2e", () => {
	useTestDb()

	it("returns 200 JSON on GET /ready when database is reachable", async () => {
		const res = await app.request("/ready")
		expect(res.status).toBe(200)
		expect(await res.json()).toEqual({ status: "ok" })
	})

	it("supports full POST, GET, PATCH, DELETE lifecycle", async () => {
		const initialList = await app.request("/items")
		expect(initialList.status).toBe(200)
		expect(await initialList.json()).toEqual([])

		const createRes = await app.request("/items", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ name: "  Mechanical Keyboard  " }),
		})
		expect(createRes.status).toBe(201)
		const created = await createRes.json()
		expect(created).toEqual({
			id: expect.any(Number),
			name: "Mechanical Keyboard",
			createdAt: expect.any(String),
			updatedAt: expect.any(String),
		})

		const listRes = await app.request("/items")
		expect(listRes.status).toBe(200)
		expect(await listRes.json()).toEqual([created])

		const getOneRes = await app.request(`/items/${created.id}`)
		expect(getOneRes.status).toBe(200)
		expect(await getOneRes.json()).toEqual(created)

		const notFoundGet = await app.request("/items/999999")
		expect(notFoundGet.status).toBe(404)
		expect(await notFoundGet.json()).toEqual({
			error: "Item 999999 not found",
			requestId: expect.any(String),
		})

		const emptyPatchRes = await app.request(`/items/${created.id}`, {
			method: "PATCH",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({}),
		})
		expect(emptyPatchRes.status).toBe(400)

		const patchRes = await app.request(`/items/${created.id}`, {
			method: "PATCH",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ name: "Updated Keyboard" }),
		})
		expect(patchRes.status).toBe(200)
		const updated = await patchRes.json()
		expect(updated.id).toBe(created.id)
		expect(updated.name).toBe("Updated Keyboard")

		const notFoundPatch = await app.request("/items/999999", {
			method: "PATCH",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ name: "Updated Keyboard" }),
		})
		expect(notFoundPatch.status).toBe(404)

		const deleteRes = await app.request(`/items/${created.id}`, {
			method: "DELETE",
		})
		expect(deleteRes.status).toBe(204)
		expect(await deleteRes.text()).toBe("")

		const getAfterDelete = await app.request(`/items/${created.id}`)
		expect(getAfterDelete.status).toBe(404)

		const deleteAgain = await app.request(`/items/${created.id}`, {
			method: "DELETE",
		})
		expect(deleteAgain.status).toBe(404)
	})
})
