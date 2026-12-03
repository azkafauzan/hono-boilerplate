import { describe, expect, it } from "bun:test"
import { Hono } from "hono"
import { cors } from "hono/cors"
import { parseCorsOrigin } from "@/common/cors"

describe("parseCorsOrigin", () => {
	it("allows standalone wildcard", () => {
		expect(parseCorsOrigin("*")).toBe("*")
		expect(parseCorsOrigin(" * ")).toBe("*")
	})

	it("normalizes single http(s) origins", () => {
		expect(parseCorsOrigin("http://localhost:3000")).toBe(
			"http://localhost:3000",
		)
		expect(parseCorsOrigin("https://app.example.com/")).toBe(
			"https://app.example.com",
		)
		expect(parseCorsOrigin("https://EXAMPLE.COM:443")).toBe(
			"https://example.com",
		)
		expect(parseCorsOrigin("http://example.com:80")).toBe("http://example.com")
		expect(parseCorsOrigin("http://[::1]:3000")).toBe("http://[::1]:3000")
	})

	it("parses, trims, and deduplicates comma-separated origins", () => {
		expect(
			parseCorsOrigin(
				" http://localhost:5173 , https://app.example.com/, http://localhost:5173 ",
			),
		).toEqual(["http://localhost:5173", "https://app.example.com"])

		expect(
			parseCorsOrigin("http://localhost:3000, http://localhost:3000/"),
		).toBe("http://localhost:3000")
	})

	it("rejects empty, mixed wildcard, non-http(s), path/query/hash, userinfo, and subdomain wildcard inputs", () => {
		for (const invalid of [
			"",
			"   ",
			",",
			" , ",
			"*,https://app.example.com",
			"https://app.example.com, *",
			"*,*",
			"localhost:3000",
			"app.example.com",
			"ftp://example.com",
			"javascript:alert(1)",
			"https://app.example.com/api",
			"https://app.example.com//",
			"https://app.example.com?a=1",
			"https://app.example.com?",
			"https://app.example.com#x",
			"https://app.example.com#",
			"https://user:pass@app.example.com",
			"https://@app.example.com",
			"https://*.example.com",
		]) {
			expect(parseCorsOrigin(invalid)).toBeNull()
		}
	})
})

describe("hono/cors integration with parseCorsOrigin", () => {
	it("sets wildcard Access-Control-Allow-Origin without Vary: Origin for *", async () => {
		const origin = parseCorsOrigin("*")
		if (origin === null) throw new Error("Expected valid origin")

		const app = new Hono()
		app.use("*", cors({ origin }))
		app.get("/health", (c) => c.json({ status: "ok" }))

		const res = await app.request("/health", {
			headers: { Origin: "https://any.example.com" },
		})
		expect(res.status).toBe(200)
		expect(res.headers.get("access-control-allow-origin")).toBe("*")
		expect(res.headers.get("vary")).toBeNull()
	})

	it("enforces multi-origin allowlist and preflight headers", async () => {
		const origin = parseCorsOrigin(
			"http://localhost:5173, https://app.example.com",
		)
		if (origin === null) throw new Error("Expected valid origin")

		const app = new Hono()
		app.use("*", cors({ origin }))
		app.get("/health", (c) => c.json({ status: "ok" }))
		app.post("/items", (c) => c.json({ ok: true }, 201))

		const allowedRes = await app.request("/health", {
			headers: { Origin: "https://app.example.com" },
		})
		expect(allowedRes.status).toBe(200)
		expect(allowedRes.headers.get("access-control-allow-origin")).toBe(
			"https://app.example.com",
		)
		expect(allowedRes.headers.get("vary")).toContain("Origin")

		const disallowedRes = await app.request("/health", {
			headers: { Origin: "https://evil.example.com" },
		})
		expect(disallowedRes.status).toBe(200)
		expect(disallowedRes.headers.get("access-control-allow-origin")).toBeNull()
		expect(disallowedRes.headers.get("vary")).toContain("Origin")

		const preflightRes = await app.request("/items", {
			method: "OPTIONS",
			headers: {
				Origin: "http://localhost:5173",
				"Access-Control-Request-Method": "POST",
				"Access-Control-Request-Headers": "Content-Type",
			},
		})
		expect(preflightRes.status).toBe(204)
		expect(preflightRes.headers.get("access-control-allow-origin")).toBe(
			"http://localhost:5173",
		)
		expect(preflightRes.headers.get("access-control-allow-methods")).toContain(
			"POST",
		)
		expect(preflightRes.headers.get("access-control-allow-headers")).toBe(
			"Content-Type",
		)
		expect(preflightRes.headers.get("vary")).toContain("Origin")
	})
})
