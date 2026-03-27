import { RoleKey, Scene, SceneStatus } from "@/lib/types";

const transitions: Record<SceneStatus, SceneStatus | null> = {
  todo: "script_done",
  script_done: "image_done",
  image_done: "video_done",
  video_done: null
};

const allowedRoles: Record<SceneStatus, RoleKey[]> = {
  todo: ["writer", "admin"],
  script_done: ["artist", "admin"],
  image_done: ["editor", "admin"],
  video_done: ["admin"]
};

export function getNextSceneStatus(status: SceneStatus): SceneStatus | null {
  return transitions[status];
}

export function canAdvanceScene(role: RoleKey, status: SceneStatus): boolean {
  return allowedRoles[status].includes(role);
}

export function advanceScene(scene: Scene, role: RoleKey): Scene {
  if (!canAdvanceScene(role, scene.status)) {
    throw new Error(`Role ${role} cannot advance scene at ${scene.status} stage.`);
  }

  const nextStatus = getNextSceneStatus(scene.status);

  if (!nextStatus) {
    return scene;
  }

  return {
    ...scene,
    status: nextStatus,
    locked: nextStatus === "todo"
  };
}

export function getStageOwner(status: SceneStatus): RoleKey {
  switch (status) {
    case "todo":
      return "writer";
    case "script_done":
      return "artist";
    case "image_done":
      return "editor";
    case "video_done":
      return "admin";
    default:
      return "admin";
  }
}
