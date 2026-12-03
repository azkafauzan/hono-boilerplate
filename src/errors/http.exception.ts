import { HTTPException } from "hono/http-exception"
import type { ContentfulStatusCode } from "hono/utils/http-status"

type ExceptionOptions = {
	cause?: unknown
	res?: Response
}

function createHttpException(
	status: ContentfulStatusCode,
	defaultMessage: string,
) {
	return class extends HTTPException {
		constructor(message = defaultMessage, options?: ExceptionOptions) {
			super(status, { ...options, message })
			this.name = new.target.name
		}
	}
}

export class BadRequestException extends createHttpException(
	400,
	"Bad Request",
) {}
export class UnauthorizedException extends createHttpException(
	401,
	"Unauthorized",
) {}
export class ForbiddenException extends createHttpException(403, "Forbidden") {}
export class NotFoundException extends createHttpException(404, "Not Found") {}
export class MethodNotAllowedException extends createHttpException(
	405,
	"Method Not Allowed",
) {}
export class NotAcceptableException extends createHttpException(
	406,
	"Not Acceptable",
) {}
export class RequestTimeoutException extends createHttpException(
	408,
	"Request Timeout",
) {}
export class ConflictException extends createHttpException(409, "Conflict") {}
export class GoneException extends createHttpException(410, "Gone") {}
export class PreconditionFailedException extends createHttpException(
	412,
	"Precondition Failed",
) {}
export class PayloadTooLargeException extends createHttpException(
	413,
	"Payload Too Large",
) {}
export class UnsupportedMediaTypeException extends createHttpException(
	415,
	"Unsupported Media Type",
) {}
export class ImATeapotException extends createHttpException(
	418,
	"I'm a teapot",
) {}
export class MisdirectedException extends createHttpException(
	421,
	"Misdirected Request",
) {}
export class UnprocessableEntityException extends createHttpException(
	422,
	"Unprocessable Entity",
) {}
export class InternalServerErrorException extends createHttpException(
	500,
	"Internal Server Error",
) {}
export class NotImplementedException extends createHttpException(
	501,
	"Not Implemented",
) {}
export class BadGatewayException extends createHttpException(
	502,
	"Bad Gateway",
) {}
export class ServiceUnavailableException extends createHttpException(
	503,
	"Service Unavailable",
) {}
export class GatewayTimeoutException extends createHttpException(
	504,
	"Gateway Timeout",
) {}
export class HttpVersionNotSupportedException extends createHttpException(
	505,
	"HTTP Version Not Supported",
) {}
