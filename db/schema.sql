CREATE TABLE IF NOT EXISTS users (
    user_id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'writer', 'artist', 'editor'))
);

CREATE TABLE IF NOT EXISTS projects (
    project_id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    style_config JSONB NOT NULL,
    admin_id INTEGER NOT NULL REFERENCES users(user_id)
);

CREATE TABLE IF NOT EXISTS scenes (
    scene_id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL REFERENCES projects(project_id),
    scene_order INTEGER NOT NULL,
    title VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('todo', 'script_done', 'image_done', 'video_done')),
    script_text TEXT,
    visual_prompt TEXT,
    image_url TEXT,
    seed_value BIGINT,
    video_url TEXT,
    current_assignee_id INTEGER REFERENCES users(user_id),
    video_preset VARCHAR(255) NOT NULL DEFAULT 'Static hold',
    audio_mode VARCHAR(255) NOT NULL DEFAULT 'No audio',
    locked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS assets (
    asset_id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL REFERENCES projects(project_id),
    asset_type VARCHAR(20) NOT NULL CHECK (asset_type IN ('character', 'background')),
    name VARCHAR(255) NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS scene_events (
    event_id SERIAL PRIMARY KEY,
    scene_id INTEGER NOT NULL REFERENCES scenes(scene_id),
    actor_user_id INTEGER REFERENCES users(user_id),
    from_status VARCHAR(20),
    to_status VARCHAR(20),
    event_type VARCHAR(50) NOT NULL,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_scenes_project_order ON scenes(project_id, scene_order);
CREATE INDEX IF NOT EXISTS idx_scenes_status ON scenes(status);
CREATE INDEX IF NOT EXISTS idx_assets_project_type ON assets(project_id, asset_type);
