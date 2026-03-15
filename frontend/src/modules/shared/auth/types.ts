export type BetterAuthSession = {
  session: {
    id: string;
    token: string;
    userId: string;
    expiresAt: string;
    createdAt: string;
    updatedAt: string;
    ipAddress: string;
    userAgent: string;
    activeOrganizationId: string | null;
    impersonatedBy: string | null;
  } | null;

  user: {
    id: string;
    name: string;
    email: string;
    emailVerified: boolean;
    image: string | null;
    createdAt: string;
    updatedAt: string;
    username: string | null;
    displayUsername: string | null;
    twoFactorEnabled: boolean;
    role: string;
    banned: boolean;
    banReason: string | null;
    banExpires: string | null;
  } | null;
};
