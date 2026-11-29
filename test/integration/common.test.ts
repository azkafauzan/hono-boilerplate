import { describe, expect, it } from "bun:test"
import pino from "pino"
import { z } from "zod"
import { NotFoundException } from "@/common/exceptions/http.exception"
import { createHttpExceptionFilter, notFoundFilter } from "@/common/filters/http-exception.filter"
import { createBearerAuthGuard } from "@/common/guards/bearer-auth.guard"
import { createLoggingInterceptor } from "@/common/interceptors/logging.interceptor"
import { createRouter } from "@/common/router"
import { parseEnv } from "@/config/env"

describe("Common pipeline & config", () => {
  it("enforces bearer auth via createBearerAuthGuard", async () => {
    const router = createRouter()
    router.onError(createHttpExceptionFilter("test"))
    router.use(
      "/protected/*",
      createBearerAuthGuard((token) => token === "secret-token"),
    )
    router.get("/protected/ping", (c) => c.json({ ok: true, token: c.get("authToken") }))

    for (const headers of [
      undefined,
      { Authorization: "Basic abc" },
      { Authorization: "Bearer   " },
      { Authorization: "Bearer secret token" },
      { Authorization: "Bearer wrong" },
    ]) {
      const res = await router.request("/protected/ping", headers ? { headers } : undefined)
      expect(res.status).toBe(401)
    }

    for (const header of ["Bearer secret-token", "bearer secret-token"]) {
      const okRes = await router.request("/protected/ping", {
        headers: { Authorization: header },
      })
      expect(okRes.status).toBe(200)
      expect(await okRes.json()).toEqual({ ok: true, token: "secret-token" })
    }
  })

  it("maps pg errors, ZodError, and hides 500 messages in production", async () => {
    const prodRouter = createRouter()
    prodRouter.onError(createHttpExceptionFilter("production"))
    prodRouter.get("/unique", () => {
      throw Object.assign(new Error("query failed", { cause: { code: "23505" } }), {
        code: "DRIZZLE_WRAPPER",
      })
    })
    prodRouter.get("/fk", () => {
      throw Object.assign(new Error("fk"), { code: "23503" })
    })
    prodRouter.get("/syntax", () => {
      throw Object.assign(new Error("bad uuid"), { code: "22P02" })
    })
    prodRouter.get("/proto", () => {
      throw Object.assign(new Error("proto"), { code: "toString" })
    })
    prodRouter.get("/zod", () => {
      z.object({ name: z.string().min(1) }).parse({ name: "" })
      return new Response("unreachable")
    })
    prodRouter.get("/boom", () => {
      throw new Error("secret internals")
    })

    const uniqueRes = await prodRouter.request("/unique")
    expect(uniqueRes.status).toBe(409)
    expect(await uniqueRes.json()).toMatchObject({
      statusCode: 409,
      error: "Conflict",
      message: "Resource already exists",
    })

    const fkRes = await prodRouter.request("/fk")
    expect(fkRes.status).toBe(400)
    expect(await fkRes.json()).toMatchObject({
      statusCode: 400,
      error: "Bad Request",
      message: "Referenced resource does not exist",
    })

    const syntaxRes = await prodRouter.request("/syntax")
    expect(syntaxRes.status).toBe(400)
    expect(await syntaxRes.json()).toMatchObject({
      statusCode: 400,
      error: "Bad Request",
      message: "Invalid input syntax",
    })

    const protoRes = await prodRouter.request("/proto")
    expect(protoRes.status).toBe(500)
    expect(await protoRes.json()).toMatchObject({ message: "Internal Server Error" })

    const zodRes = await prodRouter.request("/zod")
    expect(zodRes.status).toBe(400)
    expect(await zodRes.json()).toMatchObject({
      statusCode: 400,
      error: "Bad Request",
      message: "Validation failed",
    })

    const boomRes = await prodRouter.request("/boom")
    expect(boomRes.status).toBe(500)
    expect(await boomRes.json()).toMatchObject({ message: "Internal Server Error" })

    const devRouter = createRouter()
    devRouter.onError(createHttpExceptionFilter("development"))
    devRouter.get("/boom", () => {
      throw new Error("visible in dev")
    })
    const devBoomRes = await devRouter.request("/boom")
    expect(devBoomRes.status).toBe(500)
    expect(await devBoomRes.json()).toMatchObject({ message: "visible in dev" })
  })

  it("logs 2xx as info, 4xx as warn, 5xx as error, and skips /health", async () => {
    const entries: Array<{ level: number; path: string; status: number; err?: unknown }> = []
    const logger = pino(
      { level: "trace" },
      { write: (line) => entries.push(JSON.parse(line) as (typeof entries)[number]) },
    )

    const router = createRouter()
    router.use("*", createLoggingInterceptor(logger))
    router.onError(createHttpExceptionFilter("test"))
    router.notFound(notFoundFilter)
    router.get("/health", (c) => c.json({ status: "ok" }))
    router.get("/ok", (c) => c.json({ ok: true }))
    router.get("/missing-item", () => {
      throw new NotFoundException("Item missing")
    })
    router.get("/crash", () => {
      throw new Error("boom")
    })

    await router.request("/health")
    await router.request("/ok")
    await router.request("/unknown-route")
    await router.request("/missing-item")
    await router.request("/crash")

    expect(entries.map(({ level, path, status }) => ({ level, path, status }))).toEqual([
      { level: 30, path: "/ok", status: 200 },
      { level: 40, path: "/unknown-route", status: 404 },
      { level: 40, path: "/missing-item", status: 404 },
      { level: 50, path: "/crash", status: 500 },
    ])
  })

  it("requires valid DATABASE_URL in production env and rejects whitespace", () => {
    expect(() => parseEnv({ NODE_ENV: "production" })).toThrow("DATABASE_URL is required")
    expect(() => parseEnv({ DATABASE_URL: "   " })).toThrow("DATABASE_URL")

    const prod = parseEnv({
      NODE_ENV: "production",
      DATABASE_URL: "  postgres://user:pass@db.example.com:5432/prod  ",
      CORS_ORIGIN: "https://app.example.com",
    })
    expect(prod.PORT).toBe(3000)
    expect(prod.DATABASE_URL).toBe("postgres://user:pass@db.example.com:5432/prod")
    expect(prod.CORS_ORIGIN).toBe("https://app.example.com")
  })

  it("validates and parses CORS_ORIGIN across environments", () => {
    expect(parseEnv({ NODE_ENV: "development" }).CORS_ORIGIN).toBe("*")
    expect(parseEnv({ NODE_ENV: "test" }).CORS_ORIGIN).toBe("*")

    expect(() =>
      parseEnv({
        NODE_ENV: "production",
        DATABASE_URL: "postgres://user:pass@db.example.com:5432/prod",
      }),
    ).toThrow("CORS_ORIGIN is required in production")

    expect(
      parseEnv({
        NODE_ENV: "production",
        DATABASE_URL: "postgres://user:pass@db.example.com:5432/prod",
        CORS_ORIGIN: "*",
      }).CORS_ORIGIN,
    ).toBe("*")

    expect(parseEnv({ CORS_ORIGIN: "https://app.example.com/" }).CORS_ORIGIN).toBe(
      "https://app.example.com",
    )

    expect(
      parseEnv({
        CORS_ORIGIN: " http://localhost:5173 , https://app.example.com, http://localhost:5173 ",
      }).CORS_ORIGIN,
    ).toEqual(["http://localhost:5173", "https://app.example.com"])

    for (const invalid of [
      "",
      "   ",
      "*,https://app.example.com",
      "app.example.com",
      "https://app.example.com/api",
      "https://user:pass@app.example.com",
    ]) {
      expect(() => parseEnv({ CORS_ORIGIN: invalid })).toThrow("CORS_ORIGIN")
    }
  })
})
