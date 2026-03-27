export type RoleKey = "admin" | "writer" | "artist" | "editor";

export type SceneStatus = "todo" | "script_done" | "image_done" | "video_done";

export type ModelTaskType = "script" | "prompt" | "image" | "video" | "tts" | "review";

export interface RoleConfig {
  key: RoleKey;
  label: string;
  models: string[];
}

export interface User {
  id: number;
  username: string;
  displayName: string;
  role: RoleKey;
}

export interface StyleConfig {
  palette: string;
  environment: string;
  tone: string;
  ratio: string;
}

export interface Project {
  id: number;
  title: string;
  styleConfig: StyleConfig;
  adminId: number;
}

export interface Scene {
  id: number;
  projectId: number;
  order: number;
  title: string;
  status: SceneStatus;
  scriptText: string;
  visualPrompt: string;
  imageUrl?: string;
  seedValue?: number;
  videoUrl?: string;
  assigneeId: number;
  assigneeName: string;
  videoPreset: string;
  audioMode: string;
  locked: boolean;
  updatedAt?: string;
}

export interface Asset {
  id: number;
  projectId: number;
  type: "character" | "background";
  name: string;
  summary: string;
  tokens: string[];
}

export interface PipelineStep {
  key: SceneStatus;
  label: string;
}

export interface ModelCatalogItem {
  name: string;
  taskType: ModelTaskType;
  roles: RoleKey[];
  provider: "poe";
}

export interface DashboardData {
  project: Project;
  roles: RoleConfig[];
  scenes: Scene[];
  assets: Asset[];
  pipeline: PipelineStep[];
  modelCatalog: ModelCatalogItem[];
  activeSceneId: number;
  progress: {
    completed: number;
  };
}

export interface SessionUser {
  id: number;
  username: string;
  displayName: string;
  role: RoleKey;
}

export interface SceneEvent {
  id: number;
  sceneId: number;
  actorUserId?: number;
  fromStatus?: SceneStatus;
  toStatus?: SceneStatus;
  eventType: string;
  payload: Record<string, unknown>;
  createdAt: string;
}

export interface StoreData {
  users: User[];
  project: Project;
  roles: RoleConfig[];
  scenes: Scene[];
  assets: Asset[];
  pipeline: PipelineStep[];
  modelCatalog: ModelCatalogItem[];
  sceneEvents: SceneEvent[];
}

export interface PoeModelRoute {
  model: string;
  taskType: ModelTaskType;
  role: RoleKey;
}
