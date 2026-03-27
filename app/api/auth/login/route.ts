import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/session";
import { findUserByUsername } from "@/lib/store";

export async function POST(request: NextRequest) {
  const body = (await request.json()) as { username?: string };
  const username = body.username?.trim().toLowerCase();

  if (!username) {
    return NextResponse.json({ error: "Username is required." }, { status: 400 });
  }

  const user = await findUserByUsername(username);

  if (!user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, user.username, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 14
  });

  return NextResponse.json({
    user: {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      role: user.role
    }
  });
}
