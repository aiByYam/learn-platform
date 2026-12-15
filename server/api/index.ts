import app from '../src/app';

// Vercel's Node runtime accepts an Express application as the function
// handler. Do not call app.listen() in a serverless deployment.
// The API routes are mounted by app.ts under /api; deployment configuration is
// supplied by the Vercel project environment.
export default app;
