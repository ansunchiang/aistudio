# Deployment Files

This folder contains ready-to-use deployment assets for AI StoryFlow.

## Included

- `deploy/systemd/ai-storyflow.service`
  - systemd service unit for a Node.js deployment
- `deploy/nginx/ai-storyflow.conf`
  - Nginx reverse proxy template
- `deploy/env/.env.production.example`
  - Production environment variable template

## Docker deployment

Use the root `Dockerfile` and `docker-compose.yml`:

```bash
docker compose up -d --build
```

The app will:

- start PostgreSQL
- initialize the database
- start Next.js on port `3000`

## VM deployment

1. Copy the service file into `/etc/systemd/system/`
2. Copy the Nginx config into `/etc/nginx/sites-available/`
3. Copy the env example to `.env.local` in the app directory and fill in secrets
