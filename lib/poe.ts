import { ModelTaskType, PoeModelRoute, RoleKey } from "@/lib/types";

const taskRoutes: PoeModelRoute[] = [
  { model: "Claude-3.5-Sonnet", taskType: "script", role: "admin" },
  { model: "GPT-4o", taskType: "prompt", role: "admin" },
  { model: "Flux-dev", taskType: "image", role: "admin" },
  { model: "Luma-Dream", taskType: "video", role: "admin" },
  { model: "TTS Narration", taskType: "tts", role: "admin" },
  { model: "Claude-3.5-Sonnet", taskType: "script", role: "writer" },
  { model: "GPT-4o", taskType: "prompt", role: "writer" },
  { model: "Flux-dev", taskType: "image", role: "artist" },
  { model: "SDXL", taskType: "image", role: "artist" },
  { model: "Luma-Dream", taskType: "video", role: "editor" },
  { model: "TTS Narration", taskType: "tts", role: "editor" },
  { model: "GPT-4o", taskType: "review", role: "admin" }
];

export function resolvePoeModel(role: RoleKey, taskType: ModelTaskType): PoeModelRoute {
  const route = taskRoutes.find((item) => item.role === role && item.taskType === taskType);

  if (!route) {
    throw new Error(`No Poe route found for role=${role} taskType=${taskType}`);
  }

  return route;
}

export async function callPoeModel(params: {
  role: RoleKey;
  taskType: ModelTaskType;
  input: string;
}) {
  const route = resolvePoeModel(params.role, params.taskType);
  const apiKey = process.env.POE_API_KEY;

  if (!apiKey) {
    return {
      mode: "mock",
      route,
      output: `Mocked ${route.model} response for ${params.taskType}: ${params.input.slice(0, 120)}`
    };
  }

  const response = await fetch("https://api.poe.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: route.model,
      message: params.input,
      metadata: {
        role: params.role,
        taskType: params.taskType
      }
    })
  });

  if (!response.ok) {
    throw new Error(`Poe API request failed with ${response.status}`);
  }

  const result = await response.json();

  return {
    mode: "live",
    route,
    output: result
  };
}
