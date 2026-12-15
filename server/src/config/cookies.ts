import type { CookieOptions, Response } from 'express';
import { isProduction } from './env';

export const ACCESS_COOKIE_NAME = 'learnhub_access_token';
export const REFRESH_COOKIE_NAME = 'learnhub_refresh_token';

// Vercel hosts the client and API on different origins. Browsers require
// cross-origin credential cookies to use SameSite=None and Secure. Vercel
// sets HTTPS even when NODE_ENV was not explicitly configured in the project.
const isHttpsDeployment = isProduction || process.env.VERCEL === '1';

const baseCookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: isHttpsDeployment ? 'none' : 'lax',
  secure: isHttpsDeployment,
};

export function setAuthCookies(res: Response, accessToken: string, refreshToken: string): void {
  res.cookie(ACCESS_COOKIE_NAME, accessToken, {
    ...baseCookieOptions,
    path: '/',
    maxAge: 15 * 60 * 1000, // 15 minutes
  });

  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...baseCookieOptions,
    path: '/api/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });
}

export function clearAuthCookies(res: Response): void {
  res.clearCookie(ACCESS_COOKIE_NAME, {
    ...baseCookieOptions,
    path: '/',
  });

  res.clearCookie(REFRESH_COOKIE_NAME, {
    ...baseCookieOptions,
    path: '/api/auth',
  });
}
