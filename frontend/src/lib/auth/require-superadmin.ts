"server-only";

import { redirect } from "next/navigation";
import { getServerSession } from "./get-session";

export async function requireSuperAdmin() {
  const session = await getServerSession();

  if (!session?.session || !session?.user) {
    redirect("/auth/sign-in?callbackUrl=/admin");
  }

  if (session.user.role !== "superadmin") {
    redirect("/unauthorized");
  }

  return session;
}
