import { HTTPException } from "hono/http-exception"
import type { ContentfulStatusCode } from "hono/utils/http-status"

export const HTTP_STATUS_LABELS = new Map<number, string>([
  [400, "Bad Request"],
  [401, "Unauthorized"],
  [403, "Forbidden"],
  [404, "Not Found"],
  [409, "Conflict"],
  [415, "Unsupported Media Type"],
  [422, "Unprocessable Entity"],
  [429, "Too Many Requests"],
  [500, "Internal Server Error"],
])

export function getHttpStatusLabel(status: number): string {
  return HTTP_STATUS_LABELS.get(status) ?? "HTTP Error"
}

export interface HttpExceptionOptions {
  details?: unknown
  cause?: unknown
}

export class AppHttpException extends HTTPException {
  readonly details?: unknown

  constructor(status: ContentfulStatusCode, message?: string, options?: HttpExceptionOptions) {
    super(status, { message: message ?? getHttpStatusLabel(status), cause: options?.cause })
    this.details = options?.details
  }
}

export class BadRequestException extends AppHttpException {
  constructor(message?: string, options?: HttpExceptionOptions) {
    super(400, message, options)
  }
}

export class UnauthorizedException extends AppHttpException {
  constructor(message?: string, options?: HttpExceptionOptions) {
    super(401, message, options)
  }
}

export class ForbiddenException extends AppHttpException {
  constructor(message?: string, options?: HttpExceptionOptions) {
    super(403, message, options)
  }
}

export class NotFoundException extends AppHttpException {
  constructor(message?: string, options?: HttpExceptionOptions) {
    super(404, message, options)
  }
}

export class ConflictException extends AppHttpException {
  constructor(message?: string, options?: HttpExceptionOptions) {
    super(409, message, options)
  }
}
