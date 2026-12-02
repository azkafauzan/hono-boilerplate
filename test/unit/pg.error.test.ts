import { describe, expect, it } from "bun:test"
import { mapPgError } from "@/errors/pg.error"

describe("mapPgError", () => {
	it("maps known PostgreSQL error codes directly on the error", () => {
		const uniqueErr = Object.assign(new Error("duplicate key"), {
			code: "23505",
		})
		const fkErr = Object.assign(new Error("fk violation"), { code: "23503" })
		const syntaxErr = Object.assign(new Error("invalid syntax"), {
			code: "22P02",
		})
		const rangeErr = Object.assign(new Error("out of range"), { code: "22003" })

		expect(mapPgError(uniqueErr)).toEqual({
			status: 409,
			message: "Resource already exists",
		})
		expect(mapPgError(fkErr)).toEqual({
			status: 400,
			message: "Referenced resource does not exist",
		})
		expect(mapPgError(syntaxErr)).toEqual({
			status: 400,
			message: "Invalid input syntax",
		})
		expect(mapPgError(rangeErr)).toEqual({
			status: 400,
			message: "Numeric value out of range",
		})
	})

	it("maps PostgreSQL error codes nested on err.cause (Drizzle errors)", () => {
		const err = new Error("Failed query", { cause: { code: "23505" } })

		expect(mapPgError(err)).toEqual({
			status: 409,
			message: "Resource already exists",
		})
	})

	it("returns undefined for unknown codes or plain errors", () => {
		const unknownErr = Object.assign(new Error("unknown"), { code: "99999" })

		expect(mapPgError(unknownErr)).toBeUndefined()
		expect(mapPgError(new Error("boom"))).toBeUndefined()
	})
})
