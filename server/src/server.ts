import app from './app';
import { env } from './config/env';
import { prisma } from './prisma/client';

async function bootstrap() {
  try {
    await prisma.$connect();
    const server = app.listen(env.PORT, () => {
      console.info(`LearnHub API listening on http://localhost:${env.PORT}`);
    });

    const shutdown = async (signal: string) => {
      console.info(`Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        await prisma.$disconnect();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => void shutdown('SIGINT'));
    process.on('SIGTERM', () => void shutdown('SIGTERM'));
  } catch (error) {
    console.error('Failed to start LearnHub API:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

void bootstrap();
