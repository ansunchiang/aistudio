# AI StoryFlow Architecture

## Product slice implemented

This repository now contains an MVP slice of the PRD:

- Three-column collaborative dashboard
- RBAC-oriented workspace states for `Admin`, `Writer`, `Artist`, and `Editor`
- Scene pipeline state machine
- Poe model routing layer
- SQL schema and seed data for the collaboration domain

## Frontend

- `app/page.tsx`
  - Server-rendered entry page that loads dashboard data
- `components/dashboard-shell.tsx`
  - Main product surface that maps the PRD mock into a production-style UI
- `app/globals.css`
  - Custom dashboard styling with responsive three-column behavior

## Backend

- `app/api/dashboard/route.ts`
  - Returns the aggregated product view model
- `app/api/scenes/[sceneId]/advance/route.ts`
  - Enforces scene stage advancement with role validation
- `app/api/poe/route.ts`
  - Receives task requests and dispatches them to the configured Poe route

## Domain layer

- `lib/types.ts`
  - Core domain entities and enums
- `lib/pipeline.ts`
  - Status transitions and RBAC checks
- `lib/poe.ts`
  - Model selection strategy and live/mock Poe execution
- `lib/mock-data.ts`
  - Temporary in-memory repository used until database integration lands

## Database plan

`db/schema.sql` keeps the tables from the PRD and adds `scene_events` for auditability. That table is important for:

- notification fan-out
- approval history
- activity feeds
- rollback and debugging

`db/seed.sql` provides a bootstrap dataset matching the dashboard demo.

## Recommended next engineering milestones

1. Add authentication and derive the active role from session data.
2. Replace `mock-data.ts` with PostgreSQL-backed repositories.
3. Store image/video generation jobs and async callback results.
4. Add notification delivery for handoff between Writer, Artist, and Editor.
5. Add project settings screens for API keys, model policies, and export presets.
