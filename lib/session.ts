import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { findUserByUsername } from "@/lib/store";
import { SessionUser } from "@/lib/types";

export const SESSION_COOKIE = "storyflow_session";

export async function getSessionUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const username = cookieStore.get(SESSION_COOKIE)?.value;

  if (!username) {
    return null;
  }

  const user = await findUserByUsername(username);

  if (!user) {
    return null;
  }

  return {
    id: user.id,
    username: user.username,
    displayName: user.displayName,
    role: user.role
  };
}

export async function requireSessionUser() {
  const user = await getSessionUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}
