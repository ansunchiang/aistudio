"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { DashboardData, ModelTaskType, RoleKey, Scene, SceneStatus, SessionUser, User } from "@/lib/types";

const statusLabels: Record<SceneStatus, string> = {
  todo: "To Do",
  script_done: "Script Ready",
  image_done: "Image Ready",
  video_done: "Video Done"
};

const roleDescriptions: Record<RoleKey, string> = {
  admin: "Owns project setup, permissions, approval, and final export.",
  writer: "Expands outline into screenplay, dialogue, and structured prompts.",
  artist: "Generates consistent character and scene imagery with style control.",
  editor: "Turns keyframes into motion, syncs audio, and exports the cut."
};

const generationByRole: Record<RoleKey, Array<{ label: string; taskType: ModelTaskType }>> = {
  admin: [{ label: "AI Review", taskType: "review" }],
  writer: [
    { label: "扩写剧本", taskType: "script" },
    { label: "生成视觉 Prompt", taskType: "prompt" }
  ],
  artist: [{ label: "生成画面", taskType: "image" }],
  editor: [
    { label: "生成动效", taskType: "video" },
    { label: "生成 TTS", taskType: "tts" }
  ]
};

const stageOwnerLabel: Record<SceneStatus, string> = {
  todo: "Writer",
  script_done: "Artist",
  image_done: "Editor",
  video_done: "Admin"
};

function blankForm(scene: Scene) {
  return {
    title: scene.title,
    scriptText: scene.scriptText,
    visualPrompt: scene.visualPrompt,
    imageUrl: scene.imageUrl ?? "",
    seedValue: scene.seedValue?.toString() ?? "",
    videoUrl: scene.videoUrl ?? "",
    videoPreset: scene.videoPreset,
    audioMode: scene.audioMode,
    assigneeId: scene.assigneeId.toString()
  };
}

export function DashboardShell({
  initialData,
  sessionUser,
  users
}: {
  initialData: DashboardData;
  sessionUser: SessionUser;
  users: User[];
}) {
  const [data, setData] = useState(initialData);
  const [activeSceneId, setActiveSceneId] = useState(initialData.activeSceneId);
  const [notice, setNotice] = useState("");
  const [isPending, startTransition] = useTransition();

  const activeScene = useMemo(
    () => data.scenes.find((scene) => scene.id === activeSceneId) ?? data.scenes[0],
    [activeSceneId, data.scenes]
  );

  const [form, setForm] = useState(() => blankForm(activeScene));
  const isCurrentOwner =
    !!activeScene && (sessionUser.role === "admin" || activeScene.assigneeId === sessionUser.id);
  const canCreateScene = sessionUser.role === "admin";

  useEffect(() => {
    setForm(blankForm(activeScene));
  }, [activeScene]);

  async function refreshDashboard() {
    const response = await fetch("/api/dashboard");
    const result = (await response.json()) as { dashboard: DashboardData };
    setData(result.dashboard);
  }

  async function handleSave() {
    if (!activeScene) {
      return;
    }

    const response = await fetch(`/api/scenes/${activeScene.id}`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        ...form,
        seedValue: form.seedValue ? Number(form.seedValue) : null,
        assigneeId: Number(form.assigneeId)
      })
    });

    const result = (await response.json()) as { error?: string };

    if (!response.ok) {
      setNotice(result.error ?? "保存失败。");
      return;
    }

    await refreshDashboard();
    setNotice("分镜已保存。");
  }

  async function handleAdvance() {
    if (!activeScene) {
      return;
    }

    const response = await fetch(`/api/scenes/${activeScene.id}/advance`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ role: sessionUser.role })
    });

    const result = (await response.json()) as { error?: string };

    if (!response.ok) {
      setNotice(result.error ?? "无法推进状态。");
      return;
    }

    await refreshDashboard();
    setNotice("已推进到下一阶段。");
  }

  async function handleGenerate(taskType: ModelTaskType) {
    if (!activeScene) {
      return;
    }

    setNotice("AI 正在处理中...");

    const response = await fetch(`/api/scenes/${activeScene.id}/generate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ taskType })
    });

    const result = (await response.json()) as { error?: string };

    if (!response.ok) {
      setNotice(result.error ?? "AI 生成失败。");
      return;
    }

    await refreshDashboard();
    setNotice(`AI 已完成 ${taskType}。`);
  }

  async function handleCreateScene() {
    const response = await fetch("/api/scenes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ title: `Scene ${String(data.scenes.length + 1).padStart(2, "0")}` })
    });

    const result = (await response.json()) as { error?: string; id?: number };

    if (!response.ok) {
      setNotice(result.error ?? "无法新增分镜。");
      return;
    }

    await refreshDashboard();

    if (result.id) {
      setActiveSceneId(result.id);
    }

    setNotice("新分镜已创建。");
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    startTransition(() => {
      window.location.href = "/login";
    });
  }

  function appendAssetTokens(tokens: string[]) {
    setForm((current) => ({
      ...current,
      visualPrompt: [current.visualPrompt, tokens.join(", ")].filter(Boolean).join(", ")
    }));
  }

  return (
    <main className="page-shell">
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">AI StoryFlow / Live Collaboration Workspace</span>
          <h1>从创意到漫剧视频，现在可以真实协作和持久保存。</h1>
          <p>
            当前登录身份是 <strong>{sessionUser.displayName}</strong> / {sessionUser.role}。你可以创建分镜、
            编辑内容、调用 Poe、多角色推进流水线，所有数据都会落到本地存储文件里。
          </p>
        </div>

        <div className="hero-stats">
          <div className="stat-card">
            <span className="stat-label">Project</span>
            <span className="stat-value">{data.project.title}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Current Role</span>
            <span className="stat-value">{sessionUser.role}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Scenes</span>
            <span className="stat-value">{data.scenes.length}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Completed</span>
            <span className="stat-value">{data.progress.completed}</span>
          </div>
        </div>
      </section>

      <section className="toolbar">
        <div className="toolbar-left">
          <span className="chip">Logged in as {sessionUser.displayName}</span>
          <span className="chip">{roleDescriptions[sessionUser.role]}</span>
        </div>
        <div className="toolbar-right">
          <button
            type="button"
            className="secondary-button"
            onClick={handleCreateScene}
            disabled={!canCreateScene}
          >
            {canCreateScene ? "新建分镜" : "仅管理员可新建分镜"}
          </button>
          <button type="button" className="secondary-button" onClick={handleLogout} disabled={isPending}>
            退出登录
          </button>
        </div>
      </section>

      {notice ? <p className="notice-banner">{notice}</p> : null}

      <section className="content-grid">
        <aside className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Scene Board</h2>
              <p className="panel-subtitle">点击左侧分镜切换编辑对象。</p>
            </div>
            <span className="badge completed">
              {data.progress.completed}/{data.scenes.length}
            </span>
          </div>

          <div className="scene-list">
            {data.scenes.map((scene) => (
              <button
                key={scene.id}
                type="button"
                className={`scene-card scene-button${scene.id === activeScene?.id ? " active" : ""}`}
                onClick={() => setActiveSceneId(scene.id)}
              >
                <div className="scene-card-top">
                  <div>
                    <h3>Scene {scene.order.toString().padStart(2, "0")}</h3>
                    <div className="scene-meta">{scene.title}</div>
                  </div>
                  <span className={`badge ${scene.status}`}>{statusLabels[scene.status]}</span>
                </div>

                <p className="scene-meta">
                  Assignee: {scene.assigneeName}
                  <br />
                  Current stage owner: {stageOwnerLabel[scene.status]}
                  <br />
                  Last update: {scene.updatedAt ? new Date(scene.updatedAt).toLocaleString() : "Seed data"}
                </p>
              </button>
            ))}
          </div>
        </aside>

        <section className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Workspace</h2>
              <p className="panel-subtitle">当前分镜的可编辑内容和 AI 操作区。</p>
            </div>
            {activeScene ? (
              <span className={`badge ${activeScene.status}`}>{statusLabels[activeScene.status]}</span>
            ) : null}
          </div>

          {activeScene ? (
            <>
              <div className="role-tabs">
                {data.roles.map((role) => (
                  <div key={role.key} className="role-tab">
                    <div>
                      <strong>{role.label}</strong>
                      <div className="muted">{roleDescriptions[role.key]}</div>
                    </div>
                    <span className="badge completed">{role.models.length} models</span>
                  </div>
                ))}
              </div>

              <div className="workspace-grid">
                {sessionUser.role === "admin" ? (
                  <article className="workspace-card wide">
                    <div className="inline-row">
                      <h3>Admin Control Plane</h3>
                      <span className="muted">Project routing, assignment, approval, export</span>
                    </div>
                    <div className="form-grid">
                      <label className="field">
                        <span>Title</span>
                        <input
                          value={form.title}
                          onChange={(event) => setForm({ ...form, title: event.target.value })}
                        />
                      </label>
                      <label className="field">
                        <span>Assignee</span>
                        <select
                          value={form.assigneeId}
                          onChange={(event) => setForm({ ...form, assigneeId: event.target.value })}
                        >
                          {users.map((user) => (
                            <option key={user.id} value={user.id}>
                              {user.displayName} / {user.role}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="field">
                        <span>Image URL</span>
                        <input
                          value={form.imageUrl}
                          onChange={(event) => setForm({ ...form, imageUrl: event.target.value })}
                        />
                      </label>
                      <label className="field">
                        <span>Video URL</span>
                        <input
                          value={form.videoUrl}
                          onChange={(event) => setForm({ ...form, videoUrl: event.target.value })}
                        />
                      </label>
                    </div>
                    <div className="script-box">
                      Script:
                      {"\n"}
                      {form.scriptText || "No script yet"}
                      {"\n\n"}
                      Visual Prompt:
                      {"\n"}
                      {form.visualPrompt || "No prompt yet"}
                    </div>
                  </article>
                ) : null}

                {sessionUser.role === "writer" ? (
                  <article className="workspace-card wide">
                    <h3>Writer Module</h3>
                    <p>Markdown 剧本创作 + AI 扩写 + 分镜视觉 Prompt 生成。</p>
                    <label className="field">
                      <span>Script</span>
                      <textarea
                        rows={12}
                        value={form.scriptText}
                        onChange={(event) => setForm({ ...form, scriptText: event.target.value })}
                        disabled={!isCurrentOwner || activeScene.status !== "todo"}
                      />
                    </label>
                    <label className="field">
                      <span>Visual Prompt</span>
                      <textarea
                        rows={10}
                        value={form.visualPrompt}
                        onChange={(event) => setForm({ ...form, visualPrompt: event.target.value })}
                        disabled={!isCurrentOwner || activeScene.status !== "todo"}
                      />
                    </label>
                  </article>
                ) : null}

                {sessionUser.role === "artist" ? (
                  <article className="workspace-card wide">
                    <h3>Artist Module</h3>
                    <p>资源词注入、生图结果确认、Seed 管理和风格统一。</p>
                    <div className="script-box">
                      Source Script:
                      {"\n"}
                      {form.scriptText || "Writer has not finished this scene yet."}
                    </div>
                    <label className="field">
                      <span>Visual Prompt</span>
                      <textarea
                        rows={10}
                        value={form.visualPrompt}
                        onChange={(event) => setForm({ ...form, visualPrompt: event.target.value })}
                        disabled={!isCurrentOwner || activeScene.status !== "script_done"}
                      />
                    </label>
                    <div className="form-grid">
                      <label className="field">
                        <span>Seed</span>
                        <input
                          value={form.seedValue}
                          onChange={(event) => setForm({ ...form, seedValue: event.target.value })}
                          disabled={!isCurrentOwner || activeScene.status !== "script_done"}
                        />
                      </label>
                      <label className="field">
                        <span>Image URL</span>
                        <input
                          value={form.imageUrl}
                          onChange={(event) => setForm({ ...form, imageUrl: event.target.value })}
                          disabled={!isCurrentOwner || activeScene.status !== "script_done"}
                        />
                      </label>
                    </div>
                  </article>
                ) : null}

                {sessionUser.role === "editor" ? (
                  <article className="workspace-card wide">
                    <h3>Editor Module</h3>
                    <p>图生视频、TTS、镜头运动参数和导出配置。</p>
                    <div className="script-box">
                      Source Image:
                      {"\n"}
                      {form.imageUrl || "Artist has not delivered an image yet."}
                    </div>
                    <div className="form-grid">
                      <label className="field">
                        <span>Motion Preset</span>
                        <input
                          value={form.videoPreset}
                          onChange={(event) => setForm({ ...form, videoPreset: event.target.value })}
                          disabled={!isCurrentOwner || activeScene.status !== "image_done"}
                        />
                      </label>
                      <label className="field">
                        <span>Audio Mode</span>
                        <input
                          value={form.audioMode}
                          onChange={(event) => setForm({ ...form, audioMode: event.target.value })}
                          disabled={!isCurrentOwner || activeScene.status !== "image_done"}
                        />
                      </label>
                      <label className="field wide">
                        <span>Video URL</span>
                        <input
                          value={form.videoUrl}
                          onChange={(event) => setForm({ ...form, videoUrl: event.target.value })}
                          disabled={!isCurrentOwner || activeScene.status !== "image_done"}
                        />
                      </label>
                    </div>
                  </article>
                ) : null}

                <article className="workspace-card wide">
                  <div className="inline-row">
                    <h3>Action Console</h3>
                    <span className="muted">Role-aware automation and workflow controls</span>
                  </div>

                  <div className="action-row">
                    <button type="button" className="primary-button" onClick={handleSave} disabled={!isCurrentOwner}>
                      保存分镜
                    </button>
                    <button type="button" className="secondary-button" onClick={handleAdvance} disabled={!isCurrentOwner}>
                      推进到下一阶段
                    </button>
                    {generationByRole[sessionUser.role].map((action) => (
                      <button
                        key={action.taskType}
                        type="button"
                        className="secondary-button"
                        onClick={() => handleGenerate(action.taskType)}
                        disabled={!isCurrentOwner}
                      >
                        {action.label}
                      </button>
                    ))}
                  </div>

                  <p className="muted">
                    Current assignee: {activeScene.assigneeName}. Current stage: {statusLabels[activeScene.status]}.
                    Only the current assignee or admin can operate this scene.
                  </p>

                  <div className="timeline">
                    {data.pipeline.map((step, index) => (
                      <div key={step.key} className="timeline-step">
                        {index + 1}. {step.label}
                      </div>
                    ))}
                  </div>
                </article>
              </div>
            </>
          ) : (
            <p className="muted">还没有分镜，请先创建一个。</p>
          )}
        </section>

        <aside className="panel">
          <div className="panel-header">
            <div>
              <h2 className="panel-title">Asset Library</h2>
              <p className="panel-subtitle">点一下即可把角色词或场景词追加到 Prompt。</p>
            </div>
          </div>

          <div className="asset-list">
            {data.assets.map((asset) => (
              <article key={asset.id} className="asset-card">
                <div className="inline-row">
                  <h3>{asset.name}</h3>
                  <span className="badge completed">{asset.type}</span>
                </div>
                <p>{asset.summary}</p>
                <div className="chip-row">
                  {asset.tokens.map((token) => (
                    <button
                      key={token}
                      type="button"
                      className="chip chip-button"
                      onClick={() => appendAssetTokens([token])}
                    >
                      {token}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="secondary-button full-width"
                  onClick={() => appendAssetTokens(asset.tokens)}
                >
                  注入整组资源词
                </button>
              </article>
            ))}
          </div>
        </aside>
      </section>
    </main>
  );
}
