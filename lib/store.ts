import { PoolClient } from "pg";
import { buildDashboardData, initialStore } from "@/lib/seed-data";
import {
  Asset,
  DashboardData,
  ModelCatalogItem,
  PipelineStep,
  Project,
  RoleConfig,
  Scene,
  SceneEvent,
  StoreData,
  User
} from "@/lib/types";
import { getPool, parseJson, toOptionalNumber, toOptionalString, withTransaction } from "@/lib/db";

function mapUser(row: Record<string, unknown>): User {
  return {
    id: Number(row.user_id),
    username: String(row.username),
    displayName: String(row.display_name),
    role: String(row.role) as User["role"]
  };
}

function mapScene(row: Record<string, unknown>): Scene {
  return {
    id: Number(row.scene_id),
    projectId: Number(row.project_id),
    order: Number(row.scene_order),
    title: String(row.title),
    status: String(row.status) as Scene["status"],
    scriptText: String(row.script_text ?? ""),
    visualPrompt: String(row.visual_prompt ?? ""),
    imageUrl: toOptionalString(row.image_url),
    seedValue: toOptionalNumber(row.seed_value),
    videoUrl: toOptionalString(row.video_url),
    assigneeId: Number(row.current_assignee_id),
    assigneeName: String(row.assignee_name ?? ""),
    videoPreset: String(row.video_preset ?? ""),
    audioMode: String(row.audio_mode ?? ""),
    locked: Boolean(row.locked),
    updatedAt: row.updated_at ? new Date(String(row.updated_at)).toISOString() : undefined
  };
}

function mapAsset(row: Record<string, unknown>): Asset {
  const metadata = parseJson<{ summary?: string; tokens?: string[] }>(row.metadata, {});

  return {
    id: Number(row.asset_id),
    projectId: Number(row.project_id),
    type: String(row.asset_type) as Asset["type"],
    name: String(row.name),
    summary: metadata.summary ?? "",
    tokens: metadata.tokens ?? []
  };
}

function mapSceneEvent(row: Record<string, unknown>): SceneEvent {
  return {
    id: Number(row.event_id),
    sceneId: Number(row.scene_id),
    actorUserId: row.actor_user_id ? Number(row.actor_user_id) : undefined,
    fromStatus: toOptionalString(row.from_status) as SceneEvent["fromStatus"],
    toStatus: toOptionalString(row.to_status) as SceneEvent["toStatus"],
    eventType: String(row.event_type),
    payload: parseJson<Record<string, unknown>>(row.payload, {}),
    createdAt: new Date(String(row.created_at)).toISOString()
  };
}

async function queryStore(client?: PoolClient): Promise<StoreData> {
  const runner = client ?? getPool();

  const [usersResult, projectResult, scenesResult, assetsResult, eventsResult] = await Promise.all([
    runner.query("SELECT user_id, username, display_name, role FROM users ORDER BY user_id ASC"),
    runner.query("SELECT project_id, title, style_config, admin_id FROM projects ORDER BY project_id ASC LIMIT 1"),
    runner.query(`
      SELECT
        s.scene_id,
        s.project_id,
        s.scene_order,
        s.title,
        s.status,
        s.script_text,
        s.visual_prompt,
        s.image_url,
        s.seed_value,
        s.video_url,
        s.current_assignee_id,
        s.video_preset,
        s.audio_mode,
        s.locked,
        s.updated_at,
        u.display_name AS assignee_name
      FROM scenes s
      LEFT JOIN users u ON u.user_id = s.current_assignee_id
      ORDER BY s.scene_order ASC
    `),
    runner.query("SELECT asset_id, project_id, asset_type, name, metadata FROM assets ORDER BY asset_id ASC"),
    runner.query(`
      SELECT event_id, scene_id, actor_user_id, from_status, to_status, event_type, payload, created_at
      FROM scene_events
      ORDER BY created_at ASC, event_id ASC
    `)
  ]);

  const projectRow = projectResult.rows[0];

  if (!projectRow) {
    throw new Error("Database is not initialized. Run the seed script first.");
  }

  const project: Project = {
    id: Number(projectRow.project_id),
    title: String(projectRow.title),
    styleConfig: parseJson(projectRow.style_config, initialStore.project.styleConfig),
    adminId: Number(projectRow.admin_id)
  };

  return {
    users: usersResult.rows.map((row) => mapUser(row)),
    project,
    roles: initialStore.roles,
    scenes: scenesResult.rows.map((row) => mapScene(row)),
    assets: assetsResult.rows.map((row) => mapAsset(row)),
    pipeline: initialStore.pipeline,
    modelCatalog: initialStore.modelCatalog,
    sceneEvents: eventsResult.rows.map((row) => mapSceneEvent(row))
  };
}

export async function readStore(): Promise<StoreData> {
  return queryStore();
}

export async function readDashboard(): Promise<DashboardData> {
  const store = await readStore();
  return buildDashboardData(store);
}

export async function findUserByUsername(username: string) {
  const result = await getPool().query(
    "SELECT user_id, username, display_name, role FROM users WHERE username = $1 LIMIT 1",
    [username]
  );

  return result.rows[0] ? mapUser(result.rows[0]) : null;
}

export async function updateStore<T>(mutator: (store: StoreData) => T | Promise<T>): Promise<T> {
  return withTransaction(async (client) => {
    const store = await queryStore(client);
    const result = await mutator(store);
    await persistStore(client, store);
    return result;
  });
}

async function persistStore(client: PoolClient, store: StoreData) {
  for (const scene of store.scenes) {
    await client.query(
      `
        UPDATE scenes
        SET
          scene_order = $2,
          title = $3,
          status = $4,
          script_text = $5,
          visual_prompt = $6,
          image_url = $7,
          seed_value = $8,
          video_url = $9,
          current_assignee_id = $10,
          video_preset = $11,
          audio_mode = $12,
          locked = $13,
          updated_at = COALESCE($14::timestamptz, NOW())
        WHERE scene_id = $1
      `,
      [
        scene.id,
        scene.order,
        scene.title,
        scene.status,
        scene.scriptText,
        scene.visualPrompt,
        scene.imageUrl ?? null,
        scene.seedValue ?? null,
        scene.videoUrl ?? null,
        scene.assigneeId,
        scene.videoPreset,
        scene.audioMode,
        scene.locked,
        scene.updatedAt ?? null
      ]
    );
  }

  const existingSceneIds = new Set(
    (
      await client.query("SELECT scene_id FROM scenes")
    ).rows.map((row) => Number(row.scene_id))
  );

  for (const scene of store.scenes) {
    if (existingSceneIds.has(scene.id)) {
      continue;
    }

    await client.query(
      `
        INSERT INTO scenes (
          scene_id,
          project_id,
          scene_order,
          title,
          status,
          script_text,
          visual_prompt,
          image_url,
          seed_value,
          video_url,
          current_assignee_id,
          video_preset,
          audio_mode,
          locked,
          updated_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, COALESCE($15::timestamptz, NOW()))
      `,
      [
        scene.id,
        scene.projectId,
        scene.order,
        scene.title,
        scene.status,
        scene.scriptText,
        scene.visualPrompt,
        scene.imageUrl ?? null,
        scene.seedValue ?? null,
        scene.videoUrl ?? null,
        scene.assigneeId,
        scene.videoPreset,
        scene.audioMode,
        scene.locked,
        scene.updatedAt ?? null
      ]
    );
  }

  const existingEventIds = new Set(
    (
      await client.query("SELECT event_id FROM scene_events")
    ).rows.map((row) => Number(row.event_id))
  );

  for (const event of store.sceneEvents) {
    if (existingEventIds.has(event.id)) {
      continue;
    }

    await client.query(
      `
        INSERT INTO scene_events (
          event_id,
          scene_id,
          actor_user_id,
          from_status,
          to_status,
          event_type,
          payload,
          created_at
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::timestamptz)
      `,
      [
        event.id,
        event.sceneId,
        event.actorUserId ?? null,
        event.fromStatus ?? null,
        event.toStatus ?? null,
        event.eventType,
        JSON.stringify(event.payload),
        event.createdAt
      ]
    );
  }
}

export function createSceneEvent(
  sceneId: number,
  eventType: string,
  payload: Record<string, unknown>,
  options?: {
    actorUserId?: number;
    fromStatus?: Scene["status"];
    toStatus?: Scene["status"];
  }
): SceneEvent {
  return {
    id: Date.now(),
    sceneId,
    eventType,
    payload,
    actorUserId: options?.actorUserId,
    fromStatus: options?.fromStatus,
    toStatus: options?.toStatus,
    createdAt: new Date().toISOString()
  };
}

export function nextSceneId(store: StoreData) {
  return Math.max(100, ...store.scenes.map((scene) => scene.id)) + 1;
}

export function sortScenes(scenes: Scene[]) {
  return [...scenes].sort((a, b) => a.order - b.order);
}

export function getStaticRoles(): RoleConfig[] {
  return initialStore.roles;
}

export function getStaticPipeline(): PipelineStep[] {
  return initialStore.pipeline;
}

export function getStaticCatalog(): ModelCatalogItem[] {
  return initialStore.modelCatalog;
}
