import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { createSceneEvent, nextSceneId, sortScenes, updateStore } from "@/lib/store";

export async function POST(request: NextRequest) {
  const sessionUser = await getSessionUser();

  if (!sessionUser) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (sessionUser.role !== "admin") {
    return NextResponse.json({ error: "Only admin can create scenes." }, { status: 403 });
  }

  const body = (await request.json()) as { title?: string };

  const scene = await updateStore((store) => {
    const id = nextSceneId(store);
    const created = {
      id,
      projectId: store.project.id,
      order: store.scenes.length + 1,
      title: body.title?.trim() || `New Scene ${store.scenes.length + 1}`,
      status: "todo" as const,
      scriptText: "",
      visualPrompt: "",
      assigneeId: store.users.find((user) => user.role === "writer")?.id ?? sessionUser.id,
      assigneeName:
        store.users.find((user) => user.role === "writer")?.displayName ?? sessionUser.displayName,
      videoPreset: "Static hold",
      audioMode: "No audio",
      locked: false,
      updatedAt: new Date().toISOString()
    };

    store.scenes = sortScenes([...store.scenes, created]);
    store.sceneEvents.push(
      createSceneEvent(created.id, "scene.created", { title: created.title }, { actorUserId: sessionUser.id })
    );

    return created;
  });

  return NextResponse.json(scene, { status: 201 });
}
