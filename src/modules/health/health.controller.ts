import { createRoute } from "@hono/zod-openapi"
import { createRouter, jsonResponse } from "@/common/router"
import { HealthResponseSchema } from "./health.dto"
import type { HealthService } from "./health.service"

const checkHealthRoute = createRoute({
  method: "get",
  path: "/",
  tags: ["Health"],
  summary: "Service liveness check",
  responses: {
    200: jsonResponse(HealthResponseSchema, "Service is healthy"),
  },
})

export function createHealthController(healthService: HealthService) {
  return createRouter().openapi(checkHealthRoute, (c) => {
    return c.json(healthService.check(), 200)
  })
}
