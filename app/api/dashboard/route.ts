import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/session";
import { readDashboard, readStore } from "@/lib/store";

export async function GET() {
  const [dashboard, store, sessionUser] = await Promise.all([
    readDashboard(),
    readStore(),
    getSessionUser()
  ]);

  return NextResponse.json({
    dashboard,
    users: store.users,
    sessionUser
  });
}
