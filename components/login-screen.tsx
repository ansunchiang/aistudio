"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { User } from "@/lib/types";

export function LoginScreen({ users }: { users: User[] }) {
  const router = useRouter();
  const [selectedUser, setSelectedUser] = useState(users[0]?.username ?? "");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  async function handleLogin() {
    setError("");

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ username: selectedUser })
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
          选择一个预置角色即可登录。这个版本已支持本地持久化、分镜编辑、状态推进和 Poe 生成。
        </p>

        <div className="login-options">
          {users.map((user) => (
            <button
              key={user.id}
              type="button"
              className={`user-card${selectedUser === user.username ? " selected" : ""}`}
              onClick={() => setSelectedUser(user.username)}
            >
              <strong>{user.displayName}</strong>
              <span>{user.role}</span>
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
