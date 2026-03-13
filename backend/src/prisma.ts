import 'dotenv/config';
import { PrismaClient as PrismaMainClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';

const connectionString = process.env['DATABASE_URL'] ?? '';

const globalForPrisma = global as unknown as {
  prismaMain: PrismaMainClient | undefined;
};

function createPrismaClient() {
  const pool = new Pool({ connectionString });
  const adapter = new PrismaPg(pool);
  return new PrismaMainClient({
    adapter,
    log:
    process.env.NODE_ENV === 'development'
      ? ['query', 'error', 'warn']
      : ['error'],
  });
}

export const prismaMain =
  globalForPrisma.prismaMain ?? createPrismaClient();

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prismaMain = prismaMain;
}
