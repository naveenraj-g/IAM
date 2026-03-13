import 'dotenv/config';
import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { prismaMain } from './prisma';
import { openAPI, admin, jwt, organization } from 'better-auth/plugins';
import { createAccessControl } from 'better-auth/plugins/access';
import { oauthProvider } from '@better-auth/oauth-provider';
import { createAuthMiddleware, APIError } from 'better-auth/api';

const statement = {} as const;

const ac = createAccessControl(statement);

const adminRole = ac.newRole({});
const superAdminRole = ac.newRole({});
const guestRole = ac.newRole({});

export const auth = betterAuth({
  database: prismaAdapter(prismaMain, {
    provider: 'postgresql',
  }),

  session: {
    storeSessionInDatabase: true,
    // NOTE: Caching the session for 1 min
    // IMPORTANT: Don't cache session for long time
    cookieCache: {
      enabled: true,
      maxAge: 60, // 1 min
    },
  },

  experimental: {
    joins: true,
  },

  trustedOrigins: ['http://localhost:5001', 'http://localhost:3000'],

  emailAndPassword: {
    enabled: true,
  },

  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
    },
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    },
  },

  disabledPaths: [],

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      const protectedPaths = new Set([
        '/oauth2/create-client',
        '/oauth2/register',
      ]);

      if (!protectedPaths.has(ctx.path)) return;

      const token = ctx.getCookie(ctx.context.authCookies.sessionToken.name);

      if (!token)
        throw new APIError('UNAUTHORIZED', {
          message: 'You must be logged in to perform this action',
        });

      const [sessionId] = token.split('.');

      const session = await ctx.context.internalAdapter.findSession(sessionId);

      if (!session) {
        throw new APIError('UNAUTHORIZED', {
          message: 'Session expired or invalid. Please log in again.',
        });
      }

      const user = session.user;

      console.log(session);

      if (user.role !== 'superadmin') {
        throw new APIError('FORBIDDEN', {
          message: 'Only superadmin can create OAuth clients',
        });
      }
    }),
  },

  plugins: [
    openAPI(),

    jwt(),

    organization(),

    admin({
      ac,
      roles: {
        admin: adminRole,
        superadmin: superAdminRole,
        guest: guestRole,
      },
      adminRoles: ['admin', 'superadmin'],
      defaultRole: 'guest',
    }),

    oauthProvider({
      loginPage: process.env.LOGIN_PAGE!,
      consentPage: process.env.CONSENT_PAGE!,
      signup: {
        page: process.env.SIGNUP_PAGE!,
      },

      scopes: ['openid', 'profile', 'email', 'offline_access'],

      storeClientSecret: 'hashed',

      allowDynamicClientRegistration: false,

      clientPrivileges: ({ user }) => {
        if (!user) return false;
        return user.role === 'superadmin' || user.role === 'admin';
      },

      validAudiences: ['http://localhost:3000'],
    }),
  ],
});
