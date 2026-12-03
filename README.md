# hono-boilerplate

A REST API starter built with Bun, Hono, Drizzle ORM, PostgreSQL, Zod, Pino, and Biome. It includes request ID tracking, structured JSON logging, 1 MiB body-size limiting, health/readiness endpoints, Zod request validation, versioned Drizzle migrations, PostgreSQL error mapping, and a sample `items` CRUD module.

## Requirements

- Bun
- PostgreSQL

## Getting started

Install dependencies:

```sh
bun install
```

Copy `.env.example` to `.env` and set `DATABASE_URL` and `CORS_ORIGIN`:

```sh
cp .env.example .env
```

Apply the versioned Drizzle migrations to your PostgreSQL database:

```sh
bun run db:migrate
```

Start the development server with hot reload:

```sh
bun run dev
```

The server listens on `http://localhost:3000` by default (or the port set in `PORT`).

## Production build

Build the Bun server bundle and start it:

```sh
bun run build
bun run start
```

## Database migrations

Schema changes use versioned migrations committed under `drizzle/`:

1. Update table definitions under `src/modules/<feature>/<feature>.schema.ts` and re-export them from `src/db/schema.ts`.
2. Generate a new migration and inspect the generated SQL:

   ```sh
   bun run db:generate
   ```
3. Verify migration history integrity:

   ```sh
   bun run db:check
   ```
4. Apply migrations to the target database:

   ```sh
   bun run db:migrate
   ```

For rapid local prototyping only, `bun run db:push` pushes schema diffs directly without generating migration files. Always use versioned migrations (`db:generate` + `db:migrate`) for shared and production databases.

## Environment variables

`src/common/env.ts` validates all variables with Zod at startup.

| Variable       | Required | Default       | Notes                                                                                                                                                  |
| -------------- | -------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `PORT`         | No       | `3000`        | Integer between `1` and `65535`                                                                                                                        |
| `NODE_ENV`     | No       | `development` | `development`, `production`, or `test`                                                                                                                 |
| `DATABASE_URL` | Yes      |               | PostgreSQL connection URL                                                                                                                              |
| `CORS_ORIGIN`  | Yes      |               | `"*"` or comma-separated valid `http(s)` origins without paths (e.g., `http://localhost:3000,https://app.example.com`; never `*` with auth or cookies) |
| `LOG_LEVEL`    | No       | `info`        | `debug`, `error`, `fatal`, `info`, `silent`, `trace`, or `warn`                                                                                        |

## Scripts

- `bun run dev`: start the server with hot reload (`src/index.ts`)
- `bun run build`: bundle `src/index.ts` for Bun (`dist/index.js`, keeping dependencies external)
- `bun run start`: run the compiled bundle (`dist/index.js`)
- `bun run typecheck`: run TypeScript type checking (`tsc --noEmit`)
- `bun run lint`: run Biome lint, formatting, and import checks
- `bun run lint:fix`: auto-fix Biome lint and formatting issues
- `bun run test`: run the full Bun test suite with `NODE_ENV=test`
- `bun run test:unit`: run pure unit tests in `test/unit/` (no database required)
- `bun run db:generate`: generate a new versioned SQL migration from the Drizzle schema
- `bun run db:migrate`: apply committed migrations in `drizzle/` to `DATABASE_URL`
- `bun run db:check`: verify migration history integrity
- `bun run db:push`: push schema directly to a local development database

## Endpoints

| Method   | Path         | Description                                                                        |
| -------- | ------------ | ---------------------------------------------------------------------------------- |
| `GET`    | `/`          | Returns `Hello Hono!`                                                              |
| `GET`    | `/health`    | Liveness check; returns `200` `{ "status": "ok" }` without touching the database   |
| `GET`    | `/ready`     | Readiness check (`SELECT 1`); returns `200` `{ "status": "ok" }` or `503`          |
| `GET`    | `/items`     | List all items ordered by `id`                                                     |
| `POST`   | `/items`     | Create an item (`{ "name": "..." }`, at least 3 trimmed characters); returns `201` |
| `GET`    | `/items/:id` | Fetch one item by positive integer `id`                                            |
| `PATCH`  | `/items/:id` | Update an item (at least one field required)                                       |
| `DELETE` | `/items/:id` | Delete an item; returns `204`                                                      |

Request bodies larger than `1 MiB` are rejected with `413` (`"Payload Too Large"`). Error responses return JSON with `error` and `requestId`. Validation errors (`400`) include an `issues` array of `{ path, message }` entries. PostgreSQL error codes `23505`, `23503`, `22P02`, and `22003` map to `409` or `400` in `src/errors/pg.error.ts`. In `production`, unexpected `500` errors return `"Internal Server Error"` without the underlying error message.

## Project structure

```text
.github/workflows/
  ci.yml                # GitHub Actions CI (lint, typecheck, db:check, build, db:migrate, test)
drizzle/                # Committed versioned SQL migrations and snapshots
src/
  app.ts                # Hono app, global middleware, health/ready routes, and error handlers
  index.ts              # Bun server entrypoint (port and app.fetch)
  common/               # Env validation, CORS origin parsing, Pino logger options, AppEnv types, validator
  db/                   # pg Pool, Drizzle client, timestamp helpers, schema barrel
  errors/               # Built-in HTTP exceptions, PostgreSQL error mapper, and global 404/error handlers
  modules/
    items/              # Sample feature: items.schema.ts, items.service.ts, items.controller.ts
test/
  helper/               # Shared DB cleanup helper (useTestDb) and non-test DB safety guard
  unit/                 # Unit tests with no database dependency
  integrations/         # Schema and service integration tests
  e2e/                  # HTTP route tests using app.request()
```

## Testing

Run pure unit tests without a database:

```sh
bun run test:unit
```

To run the full test suite (including PostgreSQL integration and e2e tests), create a dedicated test database (for example `app_test`), point `.env.test` at it, apply migrations, and run `bun run test`:

```sh
# .env.test
DATABASE_URL=postgres://postgres:postgres@localhost:5432/app_test
```

```sh
NODE_ENV=test bun run db:migrate
bun run test
```

`useTestDb()` / `cleanupItems()` refuses to delete rows unless `NODE_ENV=test` **and** the database name in `DATABASE_URL` includes a `test` segment (such as `test`, `app_test`, or `my-app-test`). Running with `NODE_ENV=test` also silences Pino logs and enables `allowExitOnIdle` on the `pg` pool.
