import { redirect } from "next/navigation";
import { authApi } from "./auth-api";

export async function requireRole(roles: string[]) {
  const session = await authApi.getSession();

  if (!session?.user) {
    redirect("/login");
  }

  if (!roles.includes(session.user.role)) {
    throw new Error("Forbidden");
  }

  return session;
}
