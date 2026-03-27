# AI StoryFlow

AI StoryFlow is now a locally usable product prototype for the PRD of an AI comic-video collaboration platform. It provides:

- Role-based login for `Admin`, `Writer`, `Artist`, and `Editor`
- PostgreSQL-backed persistent data storage
- Scene creation, editing, reassignment, and status advancement
- Shared asset library for character and background continuity
- Poe API routing layer for text, image, video, TTS, and admin review
- SQL schema aligned with the PRD and extended with audit events
- Ready-to-use deployment assets for Docker, systemd, and Nginx

## Tech stack

- Next.js 15
- React 19
- TypeScript
- Plain CSS with an editorial dashboard layout

## Local development

1. Install dependencies:

```bash
npm install
```

2. Create your env file:

```bash
cp .env.example .env.local
```

3. Create a PostgreSQL database and update `DATABASE_URL` in `.env.local`.

Example:

```bash
createdb ai_storyflow
```

4. Initialize schema and seed data:

```bash
npm run db:init
```

5. Start the app:

```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000)

## Server deployment

You can deploy this project in two supported ways:

### Option 1: Docker Compose

The repository includes:

- [Dockerfile](/Users/ansun/Documents/Playground/Dockerfile)
- [docker-compose.yml](/Users/ansun/Documents/Playground/docker-compose.yml)

Run:

```bash
docker compose up -d --build
```

The app will be available on port `3000`, and PostgreSQL will run in a sibling container.

Set `POE_API_KEY` before startup if you want live model calls:

```bash
export POE_API_KEY=your-poe-api-key
docker compose up -d --build
```

### Option 2: Node.js + systemd + Nginx

The repository includes:

- [deploy/systemd/ai-storyflow.service](/Users/ansun/Documents/Playground/deploy/systemd/ai-storyflow.service)
- [deploy/nginx/ai-storyflow.conf](/Users/ansun/Documents/Playground/deploy/nginx/ai-storyflow.conf)
- [deploy/env/.env.production.example](/Users/ansun/Documents/Playground/deploy/env/.env.production.example)

Typical flow:

1. Copy the repo to `/var/www/ai-storyflow`
2. Create `.env.local` from the production env example
3. Run `npm install`
4. Run `npm run db:init`
5. Run `npm run build`
6. Install the systemd unit and start it
7. Install the Nginx config and reload Nginx

## How to use the product

1. Start the app and open the login screen.
2. Sign in as one of the seeded users:
   - `avery` / admin
   - `iris` / writer
   - `lin` / artist
   - `mika` / editor
3. Select a scene from the left board.
4. Edit script, prompt, URLs, seed, motion preset, and assignee in the center workspace.
5. Run role-specific AI actions from the action console.
6. Advance the scene to the next stage when your task is complete.

All scene changes are stored in PostgreSQL.

## API endpoints

- `GET /api/dashboard`
  - Returns dashboard data and the current session user
- `POST /api/auth/login`
  - Creates a session for a seeded user
- `POST /api/auth/logout`
  - Clears the current session
- `POST /api/scenes`
  - Creates a new scene
- `PATCH /api/scenes/:sceneId`
  - Updates a scene if the current user is the assignee or admin
- `POST /api/scenes/:sceneId/advance`
  - Advances a scene to the next pipeline stage if the role is allowed
- `POST /api/scenes/:sceneId/generate`
  - Runs a role-appropriate Poe task and writes the result back to the scene
- `POST /api/poe`
  - Raw Poe routing endpoint

## Product mapping

- `app/page.tsx`
  - Authenticated product entry
- `app/login/page.tsx`
  - Role-based login screen
- `components/dashboard-shell.tsx`
  - Interactive three-column collaborative cockpit
- `lib/store.ts`
  - PostgreSQL-backed repository for scenes, users, assets, and events
- `lib/db.ts`
  - Shared PostgreSQL connection and transaction helpers
- `scripts/init-db.mjs`
  - Initializes the database with schema and seed data
- `Dockerfile`
  - Production container image
- `docker-compose.yml`
  - One-command app + PostgreSQL deployment
- `deploy/`
  - Server deployment templates for systemd, Nginx, and production env setup
- `lib/pipeline.ts`
  - Status machine and RBAC transition guard
- `lib/poe.ts`
  - Poe model routing and request wrapper
- `db/schema.sql`
  - Core relational schema for users, projects, scenes, assets, and scene events

## Next recommended steps

1. Add password-based auth or SSO.
2. Add file uploads for art, audio, and exported videos.
3. Add async job queues for image/video generation and notifications.
4. Add timeline editing, export assembly, and approval history UI.
5. Add Prisma or Drizzle for typed migrations and query ergonomics.
