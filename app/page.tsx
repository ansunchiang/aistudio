import { redirect } from "next/navigation";
import { DashboardShell } from "@/components/dashboard-shell";
import { buildDashboardData } from "@/lib/seed-data";
import { requireSessionUser } from "@/lib/session";
import { readStore } from "@/lib/store";

export default async function HomePage() {
  const sessionUser = await requireSessionUser();
  const store = await readStore();

  if (!store.scenes.length) {
    redirect("/login");
  }

  return (
    <DashboardShell
      initialData={buildDashboardData(store)}
      sessionUser={sessionUser}
      users={store.users}
    />
  );
}
