# Graph Report - hono-boilerplate  (2026-12-04)

## Corpus Check
- 45 files · ~23,488 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 3 file(s) not represented in the graph (top: .example 1, (none) 1, .lock 1)

## Summary
- 261 nodes · 533 edges · 10 communities
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `bbe35bef`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Dependencies & Tech Stack
- Drizzle Kit Skill & Migrations
- Project Docs & Agent Rules
- http.exception.test.ts
- Biome Linter & Formatter
- Items Feature & DB Schema
- CI Verify Job & Postgres
- Hono Framework & TypeScript Config
- db.ts
- package.json

## God Nodes (most connected - your core abstractions)
1. `hono` - 14 edges
2. `scripts` - 14 edges
3. `Hono Skill` - 14 edges
4. `Drizzle Generate Operation` - 12 edges
5. `Drizzle Hints Resolution Loop` - 12 edges
6. `Drizzle Migrations Workflow` - 12 edges
7. `hono-boilerplate Tech Stack` - 12 edges
8. `Drizzle Push Operation` - 11 edges
9. `Drizzle Pull Introspection` - 10 edges
10. `zod` - 9 edges

## Surprising Connections (you probably didn't know these)
- `Non-Negotiable Safety Boundaries` --semantically_similar_to--> `Test Suite and Test Database Guard`  [INFERRED] [semantically similar]
  .agents/skills/ponytail/SKILL.md → README.md
- `Validation and Error Handling Pipeline` --references--> `validationHook()`  [EXTRACTED]
  AGENTS.md → src/common/validator.ts
- `Hono Skill` --references--> `hono`  [EXTRACTED]
  .agents/skills/hono/SKILL.md → package.json
- `Hono JSX Rendering` --conceptually_related_to--> `jsxImportSource`  [INFERRED]
  .agents/skills/hono/SKILL.md → tsconfig.json
- `Three-Tier Testing and DB Safety Rules` --references--> `pool`  [INFERRED]
  AGENTS.md → src/db/index.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Non-Interactive Ambiguity and Destructive-Change Resolution Flow** — agents_skills_drizzle_output_modes_interactivity_axis, agents_skills_drizzle_output_modes_missing_decisions_text_report, agents_skills_drizzle_hints_hints_resolution_loop, agents_skills_drizzle_hints_rename_or_create_hint, agents_skills_drizzle_hints_confirm_data_loss_hint, agents_skills_drizzle_push_destructive_changes_guard [EXTRACTED 1.00]
- **PostgreSQL Migration History Integrity, Branching, and Upgrade System** — agents_skills_drizzle_migrations_snapshot_format_v9, agents_skills_drizzle_migrations_branch_merging_and_conflicts, agents_skills_drizzle_migrations_drizzle_kit_up, agents_skills_drizzle_generate_fix_conflicts, agents_skills_drizzle_responses_and_errors_check_error [EXTRACTED 1.00]
- **Unified JSON Envelope Across Verbs and Surfaces** — agents_skills_drizzle_skill_surface_selection, agents_skills_drizzle_generate_drizzle_generate, agents_skills_drizzle_push_drizzle_push, agents_skills_drizzle_pull_drizzle_pull, agents_skills_drizzle_output_modes_output_modes, agents_skills_drizzle_responses_and_errors_response_envelope [EXTRACTED 1.00]
- **Database-Safe Testing and Migration Verification Flow** — agents_testing_conventions, readme_database_migrations_workflow, readme_testing_setup, test_helper_db_usetestdb, test_helper_db_guard_assertsafetestdb, github_workflows_ci [EXTRACTED 1.00]
- **hono-boilerplate Request Lifecycle and Error Pipeline** — agents_app_entrypoint_separation, agents_validation_and_error_pipeline, readme_api_endpoints_and_error_contract, src_app, src_common_validator_validationhook, src_errors_error_handler_errorhandler, src_errors_pg_error_mappgerror [EXTRACTED 1.00]
- **Repository AI Agent Governance Stack** — agents_agents_md, agents_skills_agents_md_skill_agents_md_skill, agents_skills_ponytail_skill_ponytail_skill, agents_skills_hono_skill_hono_skill [INFERRED 0.95]

## Communities (10 total, 0 thin omitted)

### Community 0 - "Dependencies & Tech Stack"
Cohesion: 0.16
Nodes (12): parseCorsOrigin(), env, envSchema, logger, loggerOptions, AppEnv, errorHandler(), notFoundHandler() (+4 more)

### Community 1 - "Drizzle Kit Skill & Migrations"
Cohesion: 0.19
Nodes (23): Drizzle Generate Operation, Generate Explain Dry-Run Mode, Generate Fix-Conflicts Mode, Confirm-Data-Loss Hint, Drizzle Hints Resolution Loop, Rename-or-Create Hint, Migration Branches, Merges, and Conflict Resolution, defineConfig Configuration (+15 more)

### Community 2 - "Project Docs & Agent Rules"
Cohesion: 0.09
Nodes (21): agents-md Skill, Delivery Channels (Agent Environment vs Chat), AGENTS.md Target Resolution and Scoping, Agent Directive Writing Rules, Ponytail Skill (Lazy Senior Dev Mode), Ponytail Strictness Levels (lite, full, ultra), scripts, build (+13 more)

### Community 3 - "http.exception.test.ts"
Cohesion: 0.15
Nodes (22): BadGatewayException, BadRequestException, ConflictException, ExceptionOptions, ForbiddenException, GatewayTimeoutException, GoneException, HttpVersionNotSupportedException (+14 more)

### Community 4 - "Biome Linter & Formatter"
Cohesion: 0.08
Nodes (25): Biome Formatting and Quality Gates, source, assist, actions, enabled, files, ignoreUnknown, includes (+17 more)

### Community 5 - "Items Feature & DB Schema"
Cohesion: 0.19
Nodes (14): drizzle-orm, timestamps, db, NotFoundException, app, Item, items, itemsIdParamSchema (+6 more)

### Community 6 - "CI Verify Job & Postgres"
Cohesion: 0.08
Nodes (25): CORS_ORIGIN, DATABASE_URL, NODE_ENV, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, jobs, verify (+17 more)

### Community 7 - "Hono Framework & TypeScript Config"
Cohesion: 0.11
Nodes (17): Hono CLI Verification Rule, Hono Context (c) and HonoRequest (c.req), Hono Skill, Hono JSX Rendering, Hono Multi-Runtime Adapters (v5), Hono Streaming (Raw, Text, SSE), @hono/cli@^1.0.0-rc.9, @hono/cli (+9 more)

### Community 8 - "db.ts"
Cohesion: 0.29
Nodes (5): app, pool, cleanupItems(), assertSafeTestDb(), useTestDb()

### Community 10 - "package.json"
Cohesion: 0.11
Nodes (30): Hono Request Validation (Zod and Standard Schema), hono-boilerplate Tech Stack, dependencies, drizzle-orm@^1.0.0-rc.6, hono@^4.13.23, @hono/structured-logger@^1.0.0, @hono/zod-validator@^0.9.1, pg@^8.23.1 (+22 more)

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `hono-boilerplate Tech Stack` connect `package.json` to `Project Docs & Agent Rules`, `Biome Linter & Formatter`, `Items Feature & DB Schema`, `Hono Framework & TypeScript Config`?**
  _High betweenness centrality (0.228) - this node is a cross-community bridge._
- **Should `Project Docs & Agent Rules` be split into smaller, more focused modules?**
  _Cohesion score 0.08571428571428572 - nodes in this community are weakly interconnected._
- **Why does `hono` connect `package.json` to `Dependencies & Tech Stack`, `http.exception.test.ts`, `Items Feature & DB Schema`, `Hono Framework & TypeScript Config`?**
  _High betweenness centrality (0.162) - this node is a cross-community bridge._
- **Should `http.exception.test.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.14666666666666667 - nodes in this community are weakly interconnected._
- **Should `Biome Linter & Formatter` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._
- **Should `CI Verify Job & Postgres` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._
- **Should `Hono Framework & TypeScript Config` be split into smaller, more focused modules?**
  _Cohesion score 0.11462450592885376 - nodes in this community are weakly interconnected._