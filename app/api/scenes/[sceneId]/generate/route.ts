import { NextRequest, NextResponse } from "next/server";
import { callPoeModel } from "@/lib/poe";
import { getSessionUser } from "@/lib/session";
import { createSceneEvent, updateStore } from "@/lib/store";
import { ModelTaskType, RoleKey } from "@/lib/types";

interface Context {
  params: Promise<{
    sceneId: string;
  }>;
}

function normalizeOutput(output: unknown) {
  return typeof output === "string" ? output : JSON.stringify(output, null, 2);
}

export async function POST(request: NextRequest, context: Context) {
  const sessionUser = await getSessionUser();
  const { sceneId } = await context.params;

  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as { taskType: ModelTaskType };
  const allowedTasksByRole: Record<RoleKey, ModelTaskType[]> = {
    admin: ["script", "prompt", "image", "video", "tts", "review"],
    writer: ["script", "prompt"],
    artist: ["image"],
    editor: ["video", "tts"]
  };

  if (!allowedTasksByRole[sessionUser.role].includes(body.taskType)) {
    return NextResponse.json({ error: "This role cannot run that task." }, { status: 403 });
  }

  try {
    const storeResult = await updateStore(async (store) => {
      const scene = store.scenes.find((item) => item.id === Number(sceneId));

      if (!scene) {
        throw new Error("Scene not found");
      }

      if (sessionUser.role !== "admin" && scene.assigneeId !== sessionUser.id) {
        throw new Error("Only the assignee or admin can generate for this scene.");
      }

      const promptInput = [
        `Scene title: ${scene.title}`,
        `Current script: ${scene.scriptText || "N/A"}`,
        `Current visual prompt: ${scene.visualPrompt || "N/A"}`,
        `Project style: ${store.project.styleConfig.tone}, ${store.project.styleConfig.environment}`
      ].join("\n");

      const result = await callPoeModel({
        role: sessionUser.role,
        taskType: body.taskType,
        input: promptInput
      });

      const output = normalizeOutput(result.output);

      if (body.taskType === "script") {
        scene.scriptText = output;
      } else if (body.taskType === "prompt") {
        scene.visualPrompt = output;
      } else if (body.taskType === "image") {
        scene.imageUrl = `mock://image/${scene.id}-${Date.now()}`;
      } else if (body.taskType === "video") {
        scene.videoUrl = `mock://video/${scene.id}-${Date.now()}`;
      } else if (body.taskType === "tts") {
        scene.audioMode = `AI TTS ready at ${new Date().toLocaleString("en-US", { hour12: false })}`;
      } else if (body.taskType === "review") {
        scene.audioMode = `Admin review completed at ${new Date().toISOString()}`;
      }

      scene.updatedAt = new Date().toISOString();
      store.sceneEvents.push(
        createSceneEvent(
          scene.id,
          "scene.generated",
          { taskType: body.taskType, mode: result.mode },
          { actorUserId: sessionUser.id }
        )
      );

      return { scene, generation: result };
    });

    return NextResponse.json(storeResult);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Generation failed" },
      { status: 500 }
    );
  }
}
