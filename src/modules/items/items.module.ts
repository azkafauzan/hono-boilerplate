import type { Database } from "@/db"
import { createItemsController } from "./items.controller"
import { DrizzleItemsRepository } from "./items.repository"
import { ItemsService } from "./items.service"

export function createItemsModule(db: Database) {
  return createItemsController(new ItemsService(new DrizzleItemsRepository(db)))
}
