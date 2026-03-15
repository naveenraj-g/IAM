import { serverFetch } from "../http/http-client";
import {
  getOauth2GetClients,
  signInEmail,
  SignInEmailData,
  signOut,
  signUpWithEmailAndPassword,
  SignUpWithEmailAndPasswordData,
} from "./generated";
import { BetterAuthSession } from "./types";
import { authHeaders } from "./auth-headers";

export const authApi = {
  async getSession(): Promise<BetterAuthSession | null> {
    return serverFetch("/api/auth/get-session");
  },

  async signInWithEmail(data: SignInEmailData["body"]) {
    const res = await signInEmail({
      body: {
        ...data,
      },
    });
    return res;
  },

  async signUpWithEmail(data: NonNullable<SignUpWithEmailAndPasswordData["body"]>) {
    const res = await signUpWithEmailAndPassword({
      body: {
        name: data.name,
        email: data.email,
        password: data.password,
        callbackURL: data.callbackURL,
        rememberMe: data.rememberMe,
      },
    });
    return res;
  },

  async signOut() {
    const res = await signOut({
      headers: await authHeaders(),
      throwOnError: true,
    });
    return res;
  },

  async getOAuthClients() {
    const res = await getOauth2GetClients({
      headers: await authHeaders(),
      throwOnError: true,
    });

    return res;
  },

  async createOAuthClient(data: any) {
    return serverFetch("/api/auth/oauth2/create-client", {
      method: "POST",
      data: JSON.stringify(data),
      headers: {
        "content-type": "application/json",
      },
    });
  },
};
