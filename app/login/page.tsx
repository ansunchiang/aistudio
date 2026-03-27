import { redirect } from "next/navigation";
import { LoginScreen } from "@/components/login-screen";
import { getSessionUser } from "@/lib/session";
import { readStore } from "@/lib/store";

export default async function LoginPage() {
  const sessionUser = await getSessionUser();

  if (sessionUser) {
    redirect("/");
  }

  const store = await readStore();

  return <LoginScreen users={store.users} />;
}
