import app from '../src/app';

// Vercel's Node runtime accepts an Express application as the function
// handler. Do not call app.listen() in a serverless deployment.
// The API routes are mounted by app.ts under /api.
export default app;
