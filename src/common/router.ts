import { OpenAPIHono, type z } from "@hono/zod-openapi"
import { validationErrorJson } from "./filters/http-exception.filter"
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

export const jsonResponse = <T extends z.ZodType>(schema: T, description: string) => ({
  description,
  content: { "application/json": { schema } },
})
