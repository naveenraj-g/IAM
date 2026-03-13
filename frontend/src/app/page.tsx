"use client"

import { useSession } from "@/modules/client/auth/auth-client"
import Home from "@/modules/client/auth/components/auth/Home"
// import { getServerSession } from "@/modules/server/auth-provider/auth-server";

function HomePage() {
  // const session = await getServerSession();
  const session = useSession()

  return <Home session={session.data} />
}

export default HomePage
