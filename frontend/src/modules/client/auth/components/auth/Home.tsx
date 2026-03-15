"use client";

import { signoutAction } from "@/modules/server/presentation/actions/auth";
import { useServerAction } from "zsa-react";
import { TSession } from "../../types/auth-types";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { authClient } from "../../auth-client";
import { toast } from "sonner";

function Home({ session }: { session: TSession | null }) {
  const { execute: executeSignoutAction, isPending: isSignoutActionPending } =
    useServerAction(signoutAction);

  async function handleSignout() {
    // await executeSignoutAction({});
    const { error } = await authClient.signOut();

    if (error) {
      toast.error(error.message);
    }
  }

  async function handleCreateOAuthClient() {
    const { data, error } = await authClient.oauth2.createClient({
      client_name: "test",
      redirect_uris: ["http://localhost:3000/callback"],
      grant_types: ["authorization_code", "refresh_token"],
      token_endpoint_auth_method: "client_secret_post",
      scope: "openid profile email offline_access",
    });
    console.log(data);
    if (error) {
      toast.error(error.message);
    }
  }

  /*
  {
    "client_id": "UvHiivVCMhllmPjIKOdnQAEXjlkRmiYw",
    "client_secret": "SvvGprbNicXbYjQAUwcRQeKKNUycuvjR",
    "client_secret_expires_at": 0,
    "scope": "openid profile email offline_access",
    "user_id": "OOmJmoyqIS06rdTYKC9kCJGVFf4DMQgK",
    "client_id_issued_at": 1773490039,
    "client_name": "test",
    "contacts": [],
    "redirect_uris": [
        "http://localhost:3000/callback"
    ],
    "post_logout_redirect_uris": [],
    "token_endpoint_auth_method": "client_secret_post",
    "grant_types": [
        "authorization_code",
        "refresh_token"
    ],
    "response_types": [
        "code"
    ],
    "public": false,
    "disabled": false
}
  */

  return (
    <div className="mx-auto my-6 max-w-md px-4">
      <div className="space-y-6 text-center">
        {session ? (
          <>
            <div className="text-2xl">Welcome {session.user.name}</div>
            <Button
              variant="destructive"
              onClick={handleSignout}
              disabled={isSignoutActionPending}
            >
              Sign Out
            </Button>
          </>
        ) : (
          <>
            <div className="text-2xl">You are not logged in</div>
            <Button asChild size="lg">
              <Link href="/auth/sign-in">Sign In / Sign Up</Link>
            </Button>
          </>
        )}
        <Button className="ml-4" onClick={handleCreateOAuthClient}>
          Create OAuth Client
        </Button>
      </div>
    </div>
  );
}

export default Home;
