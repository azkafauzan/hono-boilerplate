import { describe, expect, it } from "bun:test"
import { Hono } from "hono"
import { ZodError, z } from "zod"
import { validator } from "@/common/validator"

describe("validator", () => {
	const app = new Hono()
		.post(
			"/items/:id",
			validator("param", z.object({ id: z.string().transform(Number) })),
			validator("json", z.object({ name: z.string().min(3) })),
			(c) => {
				const param = c.req.valid("param")
				const body = c.req.valid("json")
				const id: number = param.id
				const name: string = body.name
				// @ts-expect-error ensures c.req.valid("json") preserves strict schema types
				void body.doesNotExist
				return c.json({ id, name })
			},
		)
		.onError((err, c) =>
			err instanceof ZodError
				? c.json({ error: "Validation failed" }, 400)
				: c.json({ error: "Other" }, 500),
		)

	it("validates param and json inputs and throws ZodError on failure", async () => {
		const ok = await app.request("/items/42", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ name: "Keyboard" }),
		})
		expect(ok.status).toBe(200)
		expect(await ok.json()).toEqual({ id: 42, name: "Keyboard" })

		const bad = await app.request("/items/42", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ name: "ab" }),
		})
		expect(bad.status).toBe(400)
		expect(await bad.json()).toEqual({ error: "Validation failed" })
	})
})
