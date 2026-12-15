import { RoleName } from '@prisma/client';

export interface AuthenticatedUser {
  id: string;
  username: string;
  email: string;
  fullName: string;
  role: RoleName;
  instructorStatus: string;
  languagePreference: string;
  themePreference: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export {};
