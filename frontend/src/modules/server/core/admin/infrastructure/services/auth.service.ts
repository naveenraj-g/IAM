import {
  SignupResponseDtoSchema,
  TSignupResponseDtoSchema,
  TSigninResponseDtoSchema,
  SigninResponseDtoSchema,
  SignoutResponseDtoSchema,
  TSignoutResponseDtoSchema,
  SigninWithSocialResponseDtoSchema,
  TSigninWithSocialResponseDtoSchema,
  SendEmailVerificationDtoSchema,
  TSendEmailVerificationDtoSchema,
} from "@/modules/entities/schemas/auth";
import { IAuthService } from "../../domain/interfaces/auth.service.interface";
import { mapBetterAuthError } from "@/modules/server/shared/errors/mappers/mapBetterAuthError";
import { headers } from "next/headers";
import {
  TSendEmailVerificationPayload,
  TSigninEmailPayload,
  TSigninWithSocialPayload,
  TSignupEmailPayload,
} from "@/modules/entities/types/auth";
import { authApi } from "@/modules/shared/auth/auth-api";

export class AuthService implements IAuthService {
  async signUpWithEmail(
    payload: TSignupEmailPayload,
  ): Promise<TSignupResponseDtoSchema> {
    const { email, name, password } = payload;

    try {
      const res = await auth.api.signUpEmail({
        body: {
          name,
          email,
          password,
          callbackURL: "/",
        },
      });

      return await SignupResponseDtoSchema.parseAsync(res);
    } catch (error) {
      mapBetterAuthError(error, "Failed to sign up user");
    }
  }

  async signInWithEmail(
    payload: TSigninEmailPayload,
  ): Promise<TSigninResponseDtoSchema> {
    const { email, password, rememberMe } = payload;

    try {
      const res = await authApi.signInWithEmail({
        email,
        password,
        rememberMe,
        callbackURL: "/",
      });

      return await SigninResponseDtoSchema.parseAsync(res.data);
    } catch (error) {
      mapBetterAuthError(error, "Failed to sign in user");
    }
  }

  async signInWithSocial(
    payload: TSigninWithSocialPayload,
  ): Promise<TSigninWithSocialResponseDtoSchema> {
    const { provider } = payload;

    try {
      const res = await auth.api.signInSocial({
        body: {
          provider,
          callbackURL: "/",
        },
      });

      return await SigninWithSocialResponseDtoSchema.parseAsync(res);
    } catch (error) {
      mapBetterAuthError(error, "Failed to sign in user");
    }
  }

  async signOut(): Promise<TSignoutResponseDtoSchema> {
    try {
      const res = await authApi.signOut();

      const data = {
        ...res.data,
        url: res.data?.success ? "/" : null,
      };

      return await SignoutResponseDtoSchema.parseAsync(data);
    } catch (error) {
      mapBetterAuthError(error, "Failed to sign out user");
    }
  }

  async sendEmailVerification(
    payload: TSendEmailVerificationPayload,
  ): Promise<TSendEmailVerificationDtoSchema> {
    try {
      const res = await auth.api.sendVerificationEmail({
        body: {
          email: payload.email,
          callbackURL: "/",
        },
      });

      return await SendEmailVerificationDtoSchema.parseAsync({
        success: res.status,
      });
    } catch (error) {
      mapBetterAuthError(error, "Failed to send verification email");
    }
  }
}
