import { describe, expect, it } from "bun:test"
import { Hono } from "hono"
import { HTTPException } from "hono/http-exception"
import { requestId } from "hono/request-id"
import type { AppEnv } from "@/common/types"
import { errorHandler } from "@/errors/error-handler"
import {
	BadGatewayException,
	BadRequestException,
	ConflictException,
	ForbiddenException,
	GatewayTimeoutException,
	GoneException,
	HttpVersionNotSupportedException,
	ImATeapotException,
	InternalServerErrorException,
	MethodNotAllowedException,
	MisdirectedException,
	NotAcceptableException,
	NotFoundException,
	NotImplementedException,
	PayloadTooLargeException,
	PreconditionFailedException,
	RequestTimeoutException,
	ServiceUnavailableException,
	UnauthorizedException,
	UnprocessableEntityException,
	UnsupportedMediaTypeException,
} from "@/errors/http.exception"

const EXCEPTIONS = [
	[BadRequestException, 400, "Bad Request", "BadRequestException"],
	[UnauthorizedException, 401, "Unauthorized", "UnauthorizedException"],
	[ForbiddenException, 403, "Forbidden", "ForbiddenException"],
	[NotFoundException, 404, "Not Found", "NotFoundException"],
	[
		MethodNotAllowedException,
		405,
		"Method Not Allowed",
		"MethodNotAllowedException",
	],
	[NotAcceptableException, 406, "Not Acceptable", "NotAcceptableException"],
	[RequestTimeoutException, 408, "Request Timeout", "RequestTimeoutException"],
	[ConflictException, 409, "Conflict", "ConflictException"],
	[GoneException, 410, "Gone", "GoneException"],
	[
		PreconditionFailedException,
		412,
		"Precondition Failed",
		"PreconditionFailedException",
	],
	[
		PayloadTooLargeException,
		413,
		"Payload Too Large",
		"PayloadTooLargeException",
	],
	[
		UnsupportedMediaTypeException,
		415,
		"Unsupported Media Type",
		"UnsupportedMediaTypeException",
	],
	[ImATeapotException, 418, "I'm a teapot", "ImATeapotException"],
	[MisdirectedException, 421, "Misdirected Request", "MisdirectedException"],
	[
		UnprocessableEntityException,
		422,
		"Unprocessable Entity",
		"UnprocessableEntityException",
	],
	[
		InternalServerErrorException,
		500,
		"Internal Server Error",
		"InternalServerErrorException",
	],
	[NotImplementedException, 501, "Not Implemented", "NotImplementedException"],
	[BadGatewayException, 502, "Bad Gateway", "BadGatewayException"],
	[
		ServiceUnavailableException,
		503,
		"Service Unavailable",
		"ServiceUnavailableException",
	],
	[GatewayTimeoutException, 504, "Gateway Timeout", "GatewayTimeoutException"],
	[
		HttpVersionNotSupportedException,
		505,
		"HTTP Version Not Supported",
		"HttpVersionNotSupportedException",
	],
] as const

describe("built-in HTTP exceptions", () => {
	it("sets status, default message, name, and inheritance for all 21 classes", () => {
		for (const [ExceptionClass, status, message, name] of EXCEPTIONS) {
			const err = new ExceptionClass()
			expect(err.status).toBe(status)
			expect(err.message).toBe(message)
			expect(err.name).toBe(name)
			expect(err).toBeInstanceOf(ExceptionClass)
			expect(err).toBeInstanceOf(HTTPException)
			expect(err).toBeInstanceOf(Error)
		}
	})

	it("accepts a custom message and options.cause", () => {
		const cause = new Error("root cause")
		const err = new NotFoundException("Item 1 not found", { cause })

		expect(err.status).toBe(404)
		expect(err.message).toBe("Item 1 not found")
		expect(err.name).toBe("NotFoundException")
		expect(err.cause).toBe(cause)
	})

	it("flows through Hono errorHandler with status and requestId", async () => {
		const app = new Hono<AppEnv>()
		app.use("*", requestId())
		app.get("/missing", () => {
			throw new NotFoundException("Item 1 not found")
		})
		app.onError(errorHandler)

		const res = await app.request("/missing")
		expect(res.status).toBe(404)
		expect(await res.json()).toEqual({
			error: "Item 1 not found",
			requestId: expect.any(String),
		})
	})
})
