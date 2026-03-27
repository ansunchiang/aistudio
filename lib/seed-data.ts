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

const project: Project = {
  id: 1,
  title: "Ashen City: Episode 01",
  styleConfig: {
    palette: "Amber dusk + ink black",
    environment: "Neo-noir industrial city",
    tone: "Melancholic, tense, cinematic",
    ratio: "16:9"
  },
  adminId: 1
};

const roles: RoleConfig[] = [
  {
    key: "admin",
    label: "Admin",
    models: ["GPT-4o", "Claude-3.5-Sonnet", "Flux-dev", "SDXL", "Luma-Dream"]
  },
  {
    key: "writer",
    label: "Writer",
    models: ["Claude-3.5-Sonnet", "GPT-4o"]
  },
  {
    key: "artist",
    label: "Artist",
    models: ["Flux-dev", "SDXL", "DALL-E 3"]
  },
  {
    key: "editor",
    label: "Editor",
    models: ["Luma-Dream", "Runway Plugin", "TTS Narration"]
  }
];

const users: User[] = [
  { id: 1, username: "avery", displayName: "Avery", role: "admin" },
  { id: 2, username: "iris", displayName: "Iris", role: "writer" },
  { id: 3, username: "lin", displayName: "Lin", role: "artist" },
  { id: 4, username: "mika", displayName: "Mika", role: "editor" }
];

const scenes: Scene[] = [
  {
    id: 101,
    projectId: 1,
    order: 1,
    title: "Rooftop Arrival",
    status: "script_done",
    scriptText:
      "The heroine lands on a rain-slick rooftop. Neon reflections break across her coat as she spots the enemy convoy below. Dialogue is sparse, with emphasis on silence, eye movement, and a sudden breath before pursuit.",
    visualPrompt:
      "Cinematic rooftop at dusk, female lead in charcoal trench coat, wet concrete, long lens compression, amber neon haze, industrial skyline, manga realism, dramatic rim light, continuity with character card A-01.",
    assigneeId: 3,
    assigneeName: "Lin",
    seedValue: 4012291,
    videoPreset: "Slow drift + coat flutter",
    audioMode: "Upload voiceover + rain bed",
    locked: false
  },
  {
    id: 102,
    projectId: 1,
    order: 2,
    title: "Convoy Intercept",
    status: "image_done",
    scriptText:
      "She leaps between cargo vehicles while drone lights sweep the alley. The scene escalates from stealth into chaos in one fluid beat.",
    visualPrompt:
      "Dynamic chase frame, convoy with armored vans, overhead drones, alley perspective, motion blur cues, stylized debris, high contrast comic action, preserve wardrobe consistency.",
    imageUrl: "https://example.com/scene-02.png",
    assigneeId: 4,
    assigneeName: "Mika",
    seedValue: 9930142,
    videoPreset: "Forward momentum + handheld shake",
    audioMode: "AI TTS temp dialogue",
    locked: false
  },
  {
    id: 103,
    projectId: 1,
    order: 3,
    title: "Control Room Reveal",
    status: "todo",
    scriptText:
      "Inside the control room, the antagonist watches the breach unfold and quietly reroutes every camera to frame her as bait.",
    visualPrompt:
      "Interior command center, glass reflections, villain in silhouette, holographic city map, cold white interface glow, restrained composition for dialogue-heavy cut.",
    assigneeId: 2,
    assigneeName: "Iris",
    videoPreset: "Minimal parallax + screen flicker",
    audioMode: "Awaiting script lock",
    locked: false
  },
  {
    id: 104,
    projectId: 1,
    order: 4,
    title: "First Cut Approval",
    status: "video_done",
    scriptText:
      "The final beat ends on a close-up: the heroine smiles once, realizing the trap before the screen cuts to black.",
    visualPrompt:
      "Extreme close-up portrait, subtle smile, heavy backlight, rain droplets, manga shading, emotional pause before blackout.",
    imageUrl: "https://example.com/scene-04.png",
    videoUrl: "https://example.com/scene-04.mp4",
    assigneeId: 1,
    assigneeName: "Avery",
    seedValue: 8812004,
    videoPreset: "2.5D push-in + black fade",
    audioMode: "Final dubbed audio",
    locked: false
  }
];

const assets: Asset[] = [
  {
    id: 1,
    projectId: 1,
    type: "character",
    name: "Lead / A-01",
    summary: "Primary heroine card with wardrobe, silhouette, and expression range constraints.",
    tokens: ["ashen-lead", "charcoal-coat", "amber-rim", "lora:lead_v2"]
  },
  {
    id: 2,
    projectId: 1,
    type: "background",
    name: "Rain Alley Pack",
    summary: "Shared alleyway environment pack for chase continuity across episodes.",
    tokens: ["wet-concrete", "neon-signage", "steam-vents", "bg:alley_pack"]
  },
  {
    id: 3,
    projectId: 1,
    type: "background",
    name: "Control Room Kit",
    summary: "Glass-heavy industrial command center with cold UI overlays and skyline views.",
    tokens: ["glass-wall", "holo-map", "cold-led", "bg:control_room"]
  }
];

const pipeline: PipelineStep[] = [
  { key: "todo", label: "Ready for Writing" },
  { key: "script_done", label: "Script Approved" },
  { key: "image_done", label: "Image Generated" },
  { key: "video_done", label: "Video Rendered" }
];

const modelCatalog: ModelCatalogItem[] = [
  { name: "GPT-4o", taskType: "review", roles: ["admin", "writer"], provider: "poe" },
  { name: "Claude-3.5-Sonnet", taskType: "script", roles: ["admin", "writer"], provider: "poe" },
  { name: "GPT-4o", taskType: "prompt", roles: ["writer"], provider: "poe" },
  { name: "Flux-dev", taskType: "image", roles: ["admin", "artist"], provider: "poe" },
  { name: "SDXL", taskType: "image", roles: ["admin", "artist"], provider: "poe" },
  { name: "Luma-Dream", taskType: "video", roles: ["admin", "editor"], provider: "poe" },
  { name: "Runway Plugin", taskType: "video", roles: ["editor"], provider: "poe" },
  { name: "TTS Narration", taskType: "tts", roles: ["editor"], provider: "poe" }
];

const sceneEvents: SceneEvent[] = [
  {
    id: 1,
    sceneId: 101,
    actorUserId: 2,
    eventType: "scene.script_ready",
    fromStatus: "todo",
    toStatus: "script_done",
    payload: { note: "Writer finished first pass." },
    createdAt: "2026-03-27T09:00:00.000Z"
  }
];

export const initialStore: StoreData = {
  users,
  project,
  roles,
  scenes,
  assets,
  pipeline,
  modelCatalog,
  sceneEvents
};

export function buildDashboardData(store: StoreData): DashboardData {
  return {
    project: store.project,
    roles: store.roles,
    scenes: store.scenes,
    assets: store.assets,
    pipeline: store.pipeline,
    modelCatalog: store.modelCatalog,
    activeSceneId: store.scenes[0]?.id ?? 0,
    progress: {
      completed: store.scenes.filter((scene) => scene.status === "video_done").length
    }
  };
}
