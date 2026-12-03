## Overview

`hono-boilerplate` is a REST API boilerplate built with Bun, Hono, Drizzle ORM, PostgreSQL, Zod, Pino, and Biome. This file defines the mandatory rules, conventions, and project layout that AI coding agents must follow when working in this repository.

## Tech Stack

- **Runtime & Test Runner**: Bun
- **Web Framework**: Hono (`hono`, `@hono/zod-validator`, `@hono/structured-logger`)
- **Language**: TypeScript with `"strict": true` and `"skipLibCheck": true` (`tsconfig.json`)
- **Database**: PostgreSQL via `pg` and Drizzle ORM (`drizzle-orm/node-postgres`, `drizzle-orm/zod`, `drizzle-kit`)
- **Validation**: Zod v4 (`zod`)
- **Logging**: Pino (`pino`)
- **Linter & Formatter**: Biome (`biome.json`)

## Workflow & Coding Rules

- **Always use the `ponytail` skill**: Read and follow `.agents/skills/ponytail/SKILL.md` (default `full` level) for every coding task in this repository. Ship the smallest complete change that solves the task; never add speculative abstractions, wrappers, options, or "for later" code; prefer deletion over addition; never cut trust-boundary validation, error handling, or security; leave a small test for new non-trivial logic; and end your final reply with 1-2 lines stating what was skipped or unchecked and any risk.
- **Use the `drizzle` skill for Drizzle tasks**: Read and follow `.agents/skills/drizzle/SKILL.md` whenever working with Drizzle ORM schemas, queries, `drizzle.config.ts`, or `drizzle-kit` migrations. Commit generated migrations in `drizzle/` (do not hand-edit `snapshot.json`).
- **Use the `hono` skill for Hono tasks**: Read and follow `.agents/skills/hono/SKILL.md` whenever working with Hono APIs, routing, middleware, validation, or testing. Use Hono CLI against `src/app.ts` with `NODE_ENV=test bun x hono request <path> src/app.ts --runtime bun` (and `NODE_ENV=test node --env-file=.env ./node_modules/.bin/hono routes -e pino -e pg src/app.ts` for route inspection), and consult `https://hono.dev/llms-full.txt` for Hono documentation.
- Use `@/*` path aliases (`./src/*`) for cross-directory imports and `./` for same-directory imports.
- Follow Biome formatting rules (tab indentation, double quotes, semicolons as needed, organized imports) and run `bun run lint` and `bun run typecheck` before finishing.
- Organize each domain feature under `src/modules/<feature>/` using `<feature>.schema.ts`, `<feature>.service.ts`, and `<feature>.controller.ts`.
- Re-export every new Drizzle table schema from `src/db/schema.ts` and reuse `timestamps` from `src/db/helper.ts`.
- Use `validator` from `@/common/validator` (wrapping `zValidator` with `validationHook`) so Zod validation failures flow into the global `errorHandler`.
- Throw built-in HTTP exceptions from `@/errors/http.exception` (such as `NotFoundException`) or `HTTPException` from services for expected HTTP errors, and let `src/errors/error-handler.ts` and `src/errors/pg.error.ts` format all error responses with `requestId`.
- Register global middleware (`secureHeaders`, `cors`, `requestId`, `structuredLogger`, `bodyLimit`), health/readiness endpoints (`/health`, `/ready`), and module routers in `src/app.ts`; keep `src/index.ts` strictly as the Bun server entrypoint exporting `port` and `fetch`.
- Validate all runtime environment variables in `src/common/env.ts` with Zod before use (`drizzle.config.ts` intentionally reads `process.env.DATABASE_URL` directly so schema-only commands like `db:generate` and `db:check` run without app runtime env vars).

## Project Structure

```text
.github/workflows/
  ci.yml                # GitHub Actions CI (lint, typecheck, db:check, build, db:migrate, test)
drizzle/                # Versioned Drizzle SQL migrations and snapshots
src/
  app.ts                # Hono app, global middleware, /health, /ready, routes, error handlers
  index.ts              # Bun server entrypoint (port + app.fetch)
  common/               # env validation, CORS origin parsing, pino logger options, AppEnv types, validator
  db/                   # pg Pool + Drizzle instance, shared column helpers, schema barrel
  errors/               # Built-in HTTP exceptions, PostgreSQL error mapper, and global Hono error/404 handlers
  modules/
    items/              # Feature module: items.schema.ts, items.service.ts, items.controller.ts
test/
  helper/               # Shared DB cleanup helpers (useTestDb) and test DB safety guard
  unit/                 # Pure unit tests without database dependencies
  integrations/         # Schema and service integration tests
  e2e/                  # End-to-end HTTP tests via app.request()
```

## Commands

- `bun install` — install dependencies
- `bun run dev` — start the development server with hot reload
- `bun run build` — build Bun production bundle (`dist/index.js`)
- `bun run start` — start the compiled bundle (`dist/index.js`)
- `bun run typecheck` — run `tsc --noEmit`
- `bun run lint` — run Biome lint, formatting, and import checks
- `bun run lint:fix` — auto-fix Biome formatting and lint issues
- `bun run test` — run the full Bun test suite with `NODE_ENV=test`
- `bun run test:unit` — run pure unit tests without a database
- `bun run db:generate` — generate a new versioned Drizzle migration
- `bun run db:migrate` — apply committed migrations to `DATABASE_URL`
- `bun run db:check` — verify Drizzle migration history integrity
- `bun run db:push` — push schema directly to a local development database

## Environment Variables

Define required variables in `.env` (see `.env.example` for the template; never commit secrets):

- `PORT` — HTTP server port (default `3000`)
- `NODE_ENV` — `development`, `production`, or `test` (default `development`)
- `DATABASE_URL` — PostgreSQL connection URL (required)
- `CORS_ORIGIN` — `"*"` or comma-separated valid `http(s)` origins without paths (required; parsed to `string | string[]`, avoid `*` with auth/cookies)
- `LOG_LEVEL` — Pino log level (`debug`, `error`, `fatal`, `info`, `silent`, `trace`, `warn`; default `info`)

## Testing

- Place pure unit tests (no DB required) in `test/unit/`, schema/service integration tests in `test/integrations/`, and HTTP route tests in `test/e2e/`.
- Import `app` from `@/app` (not `@/index`) and test endpoints using `app.request()`.
- Call `useTestDb()` from `test/helper/db.ts` in suites that read or write PostgreSQL tables; `assertSafeTestDb` refuses to wipe any database unless `NODE_ENV=test` and the database name includes a `test` segment (e.g., `app_test` in `.env.test`).
- Running with `NODE_ENV=test` silences Pino logs and enables `allowExitOnIdle` on the PostgreSQL pool.
