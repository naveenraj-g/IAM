"server-only";

import { headers } from "next/headers";

export async function authHeaders() {
  const h = await headers();
  return {
    cookie: h.get("cookie") ?? "",
  };
}
