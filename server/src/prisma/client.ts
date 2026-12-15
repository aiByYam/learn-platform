import { PrismaClient } from '@prisma/client';
import { isProduction } from '../config/env';

declare global {
  // eslint-disable-next-line no-var
  var __learnhubPrisma: PrismaClient | undefined;
}

export const prisma =
  global.__learnhubPrisma ??
  new PrismaClient({
    log: isProduction ? ['error'] : ['warn', 'error'],
  });

if (!isProduction) {
  global.__learnhubPrisma = prisma;
}
