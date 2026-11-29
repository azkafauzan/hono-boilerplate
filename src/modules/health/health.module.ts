import { createHealthController } from "./health.controller"
import { HealthService } from "./health.service"

export function createHealthModule() {
  return createHealthController(new HealthService())
}
