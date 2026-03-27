import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { createSceneEvent, updateStore } from "@/lib/store";

interface Context {
  params: Promise<{
    sceneId: string;
  }>;
}

export async function PATCH(request: NextRequest, context: Context) {
  const { sceneId } = await context.params;
  const sessionUser = await getSessionUser();

  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as Record<string, unknown>;

  const editableFields = new Set([
    "title",
    "scriptText",
    "visualPrompt",
    "imageUrl",
    "seedValue",
    "videoUrl",
    "videoPreset",
    "audioMode",
    "assigneeId"
  ]);

  try {
    const updated = await updateStore((store) => {
      const scene = store.scenes.find((item) => item.id === Number(sceneId));

      if (!scene) {
        throw new Error("Scene not found");
      }

      if (sessionUser.role !== "admin" && scene.assigneeId !== sessionUser.id) {
        throw new Error("Only the assignee or admin can edit this scene.");
      }

      Object.entries(body).forEach(([key, value]) => {
        if (!editableFields.has(key)) {
          return;
        }

        if (key === "assigneeId") {
          const assignee = store.users.find((user) => user.id === Number(value));

          if (assignee) {
            scene.assigneeId = assignee.id;
            scene.assigneeName = assignee.displayName;
          }

          return;
        }

        if (key === "seedValue" && value !== null && value !== "") {
          scene.seedValue = Number(value);
          return;
        }

        if (key === "title" && typeof value === "string") {
          scene.title = value;
        } else if (key === "scriptText" && typeof value === "string") {
          scene.scriptText = value;
        } else if (key === "visualPrompt" && typeof value === "string") {
          scene.visualPrompt = value;
        } else if (key === "imageUrl" && typeof value === "string") {
          scene.imageUrl = value;
        } else if (key === "videoUrl" && typeof value === "string") {
          scene.videoUrl = value;
        } else if (key === "videoPreset" && typeof value === "string") {
          scene.videoPreset = value;
        } else if (key === "audioMode" && typeof value === "string") {
          scene.audioMode = value;
        } else if (key === "seedValue" && (value === null || value === "")) {
          scene.seedValue = undefined;
        }
      });

      scene.updatedAt = new Date().toISOString();
      store.sceneEvents.push(
        createSceneEvent(scene.id, "scene.updated", { fields: Object.keys(body) }, { actorUserId: sessionUser.id })
      );

      return scene;
    });

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to update scene" },
      { status: 400 }
    );
  }
}
