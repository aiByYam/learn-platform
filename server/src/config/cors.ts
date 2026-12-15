import type { CorsOptions } from 'cors';
import { env } from './env';

export const corsOptions: CorsOptions = {
  origin: (origin, callback) => {
    // Vercel creates a new client-git-*.vercel.app origin for preview builds.
    // Keep the explicit production URL, while allowing only this app's
    // client-prefixed Vercel previews to send credentialed requests.
    const isLearnHubVercelPreview =
      !!origin && /^https:\/\/client-[a-z0-9-]+\.vercel\.app$/i.test(origin);

    if (!origin || origin === env.CLIENT_URL || isLearnHubVercelPreview) {
      callback(null, true);
      return;
    }
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
};
