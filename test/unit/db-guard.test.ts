import { describe, expect, it } from "bun:test"
import { assertSafeTestDb } from "../helper/db-guard"

describe("assertSafeTestDb", () => {
	it("allows NODE_ENV=test with test database names", () => {
		for (const url of [
			"postgres://postgres:postgres@localhost:5432/test",
			"postgres://postgres:postgres@localhost:5432/app_test",
			"postgres://postgres:postgres@localhost:5432/my-app-test",
			"postgres://postgres:postgres@localhost:5432/test_db",
			"postgres://postgres:postgres@localhost:5432/app_test?sslmode=disable",
		]) {
			expect(() => assertSafeTestDb("test", url)).not.toThrow()
		}
	})

	it("rejects non-test NODE_ENV even with a test database name", () => {
		const url = "postgres://postgres:postgres@localhost:5432/app_test"
		expect(() => assertSafeTestDb("development", url)).toThrow(/NODE_ENV/)
		expect(() => assertSafeTestDb("production", url)).toThrow(/NODE_ENV/)
	})

	it("rejects non-test database names and invalid URLs", () => {
		for (const url of [
			"postgres://postgres:postgres@localhost:5432/app",
			"postgres://postgres:postgres@localhost:5432/production",
			"postgres://postgres:postgres@localhost:5432/contest",
			"postgres://postgres:postgres@localhost:5432/latest",
			"postgres://postgres:postgres@localhost:5432/",
			"not-a-url",
		]) {
			expect(() => assertSafeTestDb("test", url)).toThrow(/Refusing to clean/)
		}
	})
})
