import { OpenAPIHono, type z } from "@hono/zod-openapi"
import { ErrorResponseSchema } from "@/common/dto/error.dto"
import { validationErrorJson } from "@/common/filters/http-exception.filter"
import type { AppEnv } from "./types"

/**
 * Creates a typed OpenAPIHono router with a global ValidationPipe-style hook.
 */
export function createRouter() {
  return new OpenAPIHono<AppEnv>({
    defaultHook: (result, c) => {
      if (!result.success) {
        return validationErrorJson(c, result.error.issues)
      }
    },
  })
}

export const jsonBody = <T extends z.ZodType>(schema: T) => ({
  required: true,
  content: { "application/json": { schema } },
})

export const jsonResponse = <T extends z.ZodType>(schema: T, description: string) => ({
  description,
  content: { "application/json": { schema } },
})

export const errorResponse = (description: string) => jsonResponse(ErrorResponseSchema, description)
