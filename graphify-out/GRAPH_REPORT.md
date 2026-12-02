# Graph Report - hono-boilerplate  (2026-12-02)

## Corpus Check
- Corpus is ~22,399 words - fits in a single context window. You may not need a graph.

## Summary
- 230 nodes · 454 edges · 10 communities
- Extraction: 94% EXTRACTED · 6% INFERRED · 0% AMBIGUOUS · INFERRED: 28 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Dependencies & Tech Stack
- Drizzle Kit Skill & Migrations
- Project Docs & Agent Rules
- Core App, Logging & Errors
- Biome Linter & Formatter
- Items Feature & DB Schema
- CI Verify Job & Postgres
- Hono Framework & TypeScript Config
- Package Scripts & Commands
- Testing & DB Safety Guard

## God Nodes (most connected - your core abstractions)
1. `scripts` - 14 edges
2. `Hono Skill` - 14 edges
3. `Drizzle Generate Operation` - 12 edges
4. `Drizzle Hints Resolution Loop` - 12 edges
5. `Drizzle Migrations Workflow` - 12 edges
6. `hono-boilerplate Tech Stack` - 12 edges
7. `hono` - 11 edges
8. `Drizzle Push Operation` - 11 edges
9. `Drizzle Pull Introspection` - 10 edges
10. `Drizzle Skill Entry Point` - 9 edges

## Surprising Connections (you probably didn't know these)
- `Non-Negotiable Safety Boundaries` --semantically_similar_to--> `Test Suite and Test Database Guard`  [INFERRED] [semantically similar]
  .agents/skills/ponytail/SKILL.md → README.md
- `Hono Request Validation (Zod and Standard Schema)` --references--> `@hono/zod-validator`  [EXTRACTED]
  .agents/skills/hono/SKILL.md → package.json
- `Hono Skill` --references--> `hono`  [EXTRACTED]
  .agents/skills/hono/SKILL.md → package.json
- `Hono Request Validation (Zod and Standard Schema)` --references--> `zod`  [EXTRACTED]
  .agents/skills/hono/SKILL.md → package.json
- `Three-Tier Testing and DB Safety Rules` --references--> `app`  [EXTRACTED]
  AGENTS.md → src/app.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Unified JSON Envelope Across Verbs and Surfaces** — agents_skills_drizzle_skill_surface_selection, agents_skills_drizzle_generate_drizzle_generate, agents_skills_drizzle_push_drizzle_push, agents_skills_drizzle_pull_drizzle_pull, agents_skills_drizzle_output_modes_output_modes, agents_skills_drizzle_responses_and_errors_response_envelope [EXTRACTED 1.00]
- **Non-Interactive Ambiguity and Destructive-Change Resolution Flow** — agents_skills_drizzle_output_modes_interactivity_axis, agents_skills_drizzle_output_modes_missing_decisions_text_report, agents_skills_drizzle_hints_hints_resolution_loop, agents_skills_drizzle_hints_rename_or_create_hint, agents_skills_drizzle_hints_confirm_data_loss_hint, agents_skills_drizzle_push_destructive_changes_guard [EXTRACTED 1.00]
- **PostgreSQL Migration History Integrity, Branching, and Upgrade System** — agents_skills_drizzle_migrations_snapshot_format_v9, agents_skills_drizzle_migrations_branch_merging_and_conflicts, agents_skills_drizzle_migrations_drizzle_kit_up, agents_skills_drizzle_generate_fix_conflicts, agents_skills_drizzle_responses_and_errors_check_error [EXTRACTED 1.00]
- **hono-boilerplate Request Lifecycle and Error Pipeline** — agents_app_entrypoint_separation, agents_validation_and_error_pipeline, readme_api_endpoints_and_error_contract, src_app, src_common_validator_validationhook, src_errors_error_handler_errorhandler, src_errors_pg_error_mappgerror [EXTRACTED 1.00]
- **Repository AI Agent Governance Stack** — agents_agents_md, agents_skills_agents_md_skill_agents_md_skill, agents_skills_ponytail_skill_ponytail_skill, agents_skills_hono_skill_hono_skill [INFERRED 0.95]
- **Database-Safe Testing and Migration Verification Flow** — agents_testing_conventions, readme_database_migrations_workflow, readme_testing_setup, test_helper_db_usetestdb, test_helper_db_guard_assertsafetestdb, github_workflows_ci [EXTRACTED 1.00]

## Communities (10 total, 0 thin omitted)

### Community 0 - "Dependencies & Tech Stack"
Cohesion: 0.09
Nodes (29): Hono CLI Verification Rule, hono-boilerplate Tech Stack, dependencies, drizzle-orm@^1.0.0-rc.6, hono@^4.13.23, @hono/structured-logger@^1.0.0, @hono/zod-validator@^0.9.1, pg@^8.23.1 (+21 more)

### Community 1 - "Drizzle Kit Skill & Migrations"
Cohesion: 0.19
Nodes (23): Drizzle Generate Operation, Generate Explain Dry-Run Mode, Generate Fix-Conflicts Mode, Confirm-Data-Loss Hint, Drizzle Hints Resolution Loop, Rename-or-Create Hint, Migration Branches, Merges, and Conflict Resolution, defineConfig Configuration (+15 more)

### Community 2 - "Project Docs & Agent Rules"
Cohesion: 0.11
Nodes (14): agents-md Skill, Delivery Channels (Agent Environment vs Chat), AGENTS.md Target Resolution and Scoping, Agent Directive Writing Rules, Ponytail Skill (Lazy Senior Dev Mode), Ponytail Strictness Levels (lite, full, ultra), jobs, name (+6 more)

### Community 3 - "Core App, Logging & Errors"
Cohesion: 0.14
Nodes (16): pino, app, envSchema, parse, logger, loggerOptions, AppEnv, AppLogger (+8 more)

### Community 4 - "Biome Linter & Formatter"
Cohesion: 0.08
Nodes (25): Biome Formatting and Quality Gates, source, assist, actions, enabled, files, ignoreUnknown, includes (+17 more)

### Community 5 - "Items Feature & DB Schema"
Cohesion: 0.20
Nodes (12): drizzle-orm, hono, validationHook(), timestamps, items, Items, itemsIdParamSchema, itemsInsertSchema (+4 more)

### Community 6 - "CI Verify Job & Postgres"
Cohesion: 0.11
Nodes (19): CORS_ORIGIN, DATABASE_URL, NODE_ENV, POSTGRES_DB, POSTGRES_PASSWORD, POSTGRES_USER, verify, env (+11 more)

### Community 7 - "Hono Framework & TypeScript Config"
Cohesion: 0.15
Nodes (14): Hono Context (c) and HonoRequest (c.req), Hono Skill, Hono JSX Rendering, Hono Request Validation (Zod and Standard Schema), Hono Multi-Runtime Adapters (v5), Hono Streaming (Raw, Text, SSE), compilerOptions, jsx (+6 more)

### Community 8 - "Package Scripts & Commands"
Cohesion: 0.15
Nodes (13): scripts, build, db:check, db:generate, db:migrate, db:push, dev, lint (+5 more)

### Community 9 - "Testing & DB Safety Guard"
Cohesion: 0.35
Nodes (4): pool, cleanupItems(), assertSafeTestDb(), useTestDb()

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `hono-boilerplate Tech Stack` connect `Dependencies & Tech Stack` to `Project Docs & Agent Rules`, `Core App, Logging & Errors`, `Biome Linter & Formatter`, `Items Feature & DB Schema`?**
  _High betweenness centrality (0.239) - this node is a cross-community bridge._
- **Should `Dependencies & Tech Stack` be split into smaller, more focused modules?**
  _Cohesion score 0.09475806451612903 - nodes in this community are weakly interconnected._
- **Why does `jobs` connect `Project Docs & Agent Rules` to `CI Verify Job & Postgres`?**
  _High betweenness centrality (0.131) - this node is a cross-community bridge._
- **Should `Project Docs & Agent Rules` be split into smaller, more focused modules?**
  _Cohesion score 0.11330049261083744 - nodes in this community are weakly interconnected._
- **Why does `verify` connect `CI Verify Job & Postgres` to `Project Docs & Agent Rules`?**
  _High betweenness centrality (0.129) - this node is a cross-community bridge._
- **Should `Core App, Logging & Errors` be split into smaller, more focused modules?**
  _Cohesion score 0.1354679802955665 - nodes in this community are weakly interconnected._
- **Should `Biome Linter & Formatter` be split into smaller, more focused modules?**
  _Cohesion score 0.07692307692307693 - nodes in this community are weakly interconnected._