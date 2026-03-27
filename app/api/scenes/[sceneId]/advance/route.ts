import { NextRequest, NextResponse } from "next/server";
import { advanceScene, canOperateScene, getStageOwner } from "@/lib/pipeline";
import { getSessionUser } from "@/lib/session";
import { createSceneEvent, updateStore } from "@/lib/store";
import { RoleKey } from "@/lib/types";

interface Context {
  params: Promise<{
    sceneId: string;
  }>;
}

export async function POST(request: NextRequest, context: Context) {
  const { sceneId } = await context.params;
  const body = (await request.json()) as { role: RoleKey };
  const sessionUser = await getSessionUser();

  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (sessionUser.role !== body.role) {
    return NextResponse.json({ error: "Role mismatch" }, { status: 403 });
  }

  try {
    const updated = await updateStore((store) => {
      const scene = store.scenes.find((item) => item.id === Number(sceneId));

      if (!scene) {
        throw new Error("Scene not found");
      }

      if (!canOperateScene(scene, sessionUser.id, sessionUser.role)) {
        throw new Error("Only the current assignee or admin can advance this scene.");
      }

      const previousStatus = scene.status;
      const nextScene = advanceScene(scene, body.role);
      const ownerRole = getStageOwner(nextScene.status);
      const nextUser =
        store.users.find((user) => user.role === ownerRole) ??
        store.users.find((user) => user.id === store.project.adminId);

      scene.status = nextScene.status;
      scene.locked = nextScene.locked;
      scene.assigneeId = nextUser?.id ?? scene.assigneeId;
      scene.assigneeName = nextUser?.displayName ?? scene.assigneeName;
      scene.updatedAt = new Date().toISOString();

      store.sceneEvents.push(
        createSceneEvent(
          scene.id,
          "scene.status_advanced",
          { actorRole: body.role },
          {
            actorUserId: sessionUser.id,
            fromStatus: previousStatus,
            toStatus: nextScene.status
          }
        )
      );

      return scene;
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to advance scene" },
      { status: 400 }
    );
  }
}
