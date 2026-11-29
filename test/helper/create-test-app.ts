import { type AppModuleOptions, createApp } from "@/app.module"
import { parseTestEnv } from "./db"

export function createTestApp(options: AppModuleOptions = {}) {
  return createApp({
    ...options,
    env: options.env ?? parseTestEnv(),
  })
}
