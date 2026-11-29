import { createMiddleware } from "hono/factory"
import { UnauthorizedException } from "@/common/exceptions/http.exception"
import type { AppEnv } from "@/common/types"

const BEARER_PATTERN = /^Bearer\s+(\S+)$/i

export type TokenVerifier = (token: string) => boolean | Promise<boolean>

/**
 * Reusable Guard middleware modeled after NestJS AuthGuard.
 */
export function createBearerAuthGuard(verifyToken: TokenVerifier) {
  return createMiddleware<AppEnv>(async (c, next) => {
    const token = c.req.header("authorization")?.trim().match(BEARER_PATTERN)?.[1]
    if (!token) {
      throw new UnauthorizedException("Missing or invalid Authorization header")
    }

    if (!(await verifyToken(token))) {
      throw new UnauthorizedException("Invalid or expired token")
    }

    c.set("authToken", token)
    await next()
  })
}
