import type { NextFunction, Request, Response } from 'express';
import { ACCESS_COOKIE_NAME } from '../config/cookies';
import { prisma } from '../prisma/client';
import { AppError } from '../utils/AppError';
import { asyncHandler } from '../utils/asyncHandler';
import { verifyAccessToken } from '../utils/jwt';

export const authenticate = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    const cookieToken = req.cookies?.[ACCESS_COOKIE_NAME] as string | undefined;
    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : undefined;

    const token = cookieToken || bearerToken;
    if (!token) {
      throw AppError.unauthorized('Authentication required', 'AUTH_MISSING_TOKEN');
    }

    let decoded;
    try {
      decoded = verifyAccessToken(token);
    } catch {
      throw AppError.unauthorized('Invalid or expired session token', 'AUTH_INVALID_TOKEN');
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.sub },
      include: { role: true },
    });

    if (!user) {
      throw AppError.unauthorized('Account not found', 'AUTH_USER_NOT_FOUND');
    }

    if (!user.isActive) {
      throw AppError.forbidden('Account is deactivated. Please contact support.', 'ACCOUNT_DISABLED');
    }

    req.user = {
      id: user.id,
      username: user.username,
      email: user.email,
      fullName: user.fullName,
      role: user.role.name,
      instructorStatus: user.instructorStatus,
      languagePreference: user.languagePreference,
      themePreference: user.themePreference,
    };

    next();
  },
);

export const optionalAuthenticate = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction) => {
    const cookieToken = req.cookies?.[ACCESS_COOKIE_NAME] as string | undefined;
    const authHeader = req.headers.authorization;
    const bearerToken =
      authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : undefined;

    const token = cookieToken || bearerToken;
    if (!token) {
      return next();
    }

    try {
      const decoded = verifyAccessToken(token);
      const user = await prisma.user.findUnique({
        where: { id: decoded.sub },
        include: { role: true },
      });

      if (user && user.isActive) {
        req.user = {
          id: user.id,
          username: user.username,
          email: user.email,
          fullName: user.fullName,
          role: user.role.name,
          instructorStatus: user.instructorStatus,
          languagePreference: user.languagePreference,
          themePreference: user.themePreference,
        };
      }
    } catch {
      // Optional auth ignores expired/invalid tokens
    }

    next();
  },
);
