"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { getDemoCredentials } from "@/lib/auth";
import { User } from "@/lib/types";

export function LoginScreen({ users }: { users: User[] }) {
  const router = useRouter();
  const [username, setUsername] = useState(users[0]?.username ?? "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const demoCredentials = getDemoCredentials();

  async function handleLogin() {
    setError("");

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ username, password })
    });

    if (!response.ok) {
      const result = (await response.json()) as { error?: string };
      setError(result.error ?? "Unable to sign in.");
      return;
    }

    startTransition(() => {
      router.push("/");
      router.refresh();
    });
  }

  return (
    <main className="login-shell">
      <section className="login-card">
        <span className="eyebrow">AI StoryFlow / Team Sign In</span>
        <h1>进入协作工作台</h1>
        <p className="muted">
          使用账号口令登录。系统会根据角色自动进入对应工作流，并限制越权操作。
        </p>

        <div className="form-grid">
          <label className="field wide">
            <span>Username</span>
            <input value={username} onChange={(event) => setUsername(event.target.value)} />
          </label>
          <label className="field wide">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  void handleLogin();
                }
              }}
            />
          </label>
        </div>

        <div className="login-options">
          {demoCredentials.map((item) => (
            <button
              key={item.username}
              type="button"
              className={`user-card${username === item.username ? " selected" : ""}`}
              onClick={() => {
                setUsername(item.username);
                setPassword(item.password);
              }}
            >
              <strong>{item.username}</strong>
              <span>{item.role}</span>
            </button>
          ))}
        </div>

        <button type="button" className="primary-button" onClick={handleLogin} disabled={isPending}>
          {isPending ? "Signing in..." : "进入系统"}
        </button>

        {error ? <p className="error-text">{error}</p> : null}
      </section>
    </main>
  );
}
