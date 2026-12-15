import { InstructorApprovalStatus, RoleName } from '@prisma/client';
import { isProduction } from '../config/env';
import { storageService } from '../config/storage';
import { roleRepository } from '../repositories/role.repository';
import { userRepository, type UserWithRole } from '../repositories/user.repository';
import { AppError } from '../utils/AppError';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import {
  generateOpaqueToken,
  hashPassword,
  hashToken,
  verifyPassword,
} from '../utils/password';
import type {
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  UpdatePreferencesInput,
  UpdateProfileInput,
  VerifyEmailInput,
} from '../validators/auth.validator';

export interface SafeUserDto {
  id: string;
  username: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  bio: string | null;
  role: RoleName;
  instructorStatus: InstructorApprovalStatus;
  languagePreference: string;
  themePreference: string;
  isActive: boolean;
  isEmailVerified: boolean;
  createdAt: Date;
}

export function toSafeUser(user: UserWithRole): SafeUserDto {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    fullName: user.fullName,
    avatarUrl: user.avatarUrl,
    bio: user.bio,
    role: user.role.name,
    instructorStatus: user.instructorStatus,
    languagePreference: user.languagePreference,
    themePreference: user.themePreference,
    isActive: user.isActive,
    isEmailVerified: user.isEmailVerified,
    createdAt: user.createdAt,
  };
}

async function issueSessionTokens(user: UserWithRole) {
  const accessToken = signAccessToken(user.id, user.role.name);
  const refreshToken = signRefreshToken(user.id);
  const refreshHash = hashToken(refreshToken);

  await userRepository.updateRefreshTokenHash(user.id, refreshHash);

  return {
    user: toSafeUser(user),
    accessToken,
    refreshToken,
  };
}

export const authService = {
  async register(input: RegisterInput) {
    const existing = await userRepository.findExistingByEmailOrUsername(
      input.email,
      input.username,
    );

    if (existing) {
      if (existing.email === input.email) {
        throw AppError.conflict('Email is already registered', 'EMAIL_EXISTS');
      }
      throw AppError.conflict('Username is already taken', 'USERNAME_EXISTS');
    }

    const roleName =
      input.role === 'INSTRUCTOR' ? RoleName.INSTRUCTOR : RoleName.STUDENT;
    const roleRecord = await roleRepository.findByName(roleName);

    if (!roleRecord) {
      throw new AppError(
        'System roles are not initialized. Please run database seed.',
        500,
        'ROLES_NOT_SEEDED',
      );
    }

    const passwordHash = await hashPassword(input.password);
    const instructorStatus =
      roleName === RoleName.INSTRUCTOR
        ? InstructorApprovalStatus.PENDING
        : InstructorApprovalStatus.NONE;

    const verifyToken = generateOpaqueToken(24);
    const verifyTokenHash = hashToken(verifyToken);
    const verifyExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    const user = await userRepository.create({
      username: input.username,
      email: input.email,
      passwordHash,
      fullName: input.fullName,
      roleId: roleRecord.id,
      instructorStatus,
      languagePreference: input.languagePreference ?? 'en',
      emailVerifyTokenHash: verifyTokenHash,
      emailVerifyExpiresAt: verifyExpiresAt,
    });

    const session = await issueSessionTokens(user);
    return {
      ...session,
      ...(!isProduction ? { devVerificationToken: verifyToken } : {}),
    };
  },

  async login(input: LoginInput) {
    const user = await userRepository.findByEmailOrUsername(input.identifier);
    if (!user) {
      throw AppError.unauthorized('Invalid credentials', 'INVALID_CREDENTIALS');
    }

    const passwordMatches = await verifyPassword(input.password, user.passwordHash);
    if (!passwordMatches) {
      throw AppError.unauthorized('Invalid credentials', 'INVALID_CREDENTIALS');
    }

    if (!user.isActive) {
      throw AppError.forbidden(
        'Your account is currently deactivated',
        'ACCOUNT_DISABLED',
      );
    }

    return issueSessionTokens(user);
  },

  async refresh(rawRefreshToken: string | undefined) {
    if (!rawRefreshToken) {
      throw AppError.unauthorized('Refresh token missing', 'MISSING_REFRESH_TOKEN');
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(rawRefreshToken);
    } catch {
      throw AppError.unauthorized('Invalid or expired refresh token', 'INVALID_REFRESH_TOKEN');
    }

    const user = await userRepository.findById(decoded.sub);
    if (!user || !user.refreshTokenHash) {
      throw AppError.unauthorized('Session is no longer valid', 'SESSION_REVOKED');
    }

    const incomingHash = hashToken(rawRefreshToken);
    if (incomingHash !== user.refreshTokenHash) {
      await userRepository.updateRefreshTokenHash(user.id, null);
      throw AppError.unauthorized('Refresh token mismatch', 'TOKEN_REUSE_DETECTED');
    }

    if (!user.isActive) {
      throw AppError.forbidden('Your account is currently deactivated', 'ACCOUNT_DISABLED');
    }

    return issueSessionTokens(user);
  },

  async logout(userId: string | undefined) {
    if (userId) {
      await userRepository.updateRefreshTokenHash(userId, null);
    }
  },

  async getMe(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw AppError.notFound('User not found', 'USER_NOT_FOUND');
    }
    return toSafeUser(user);
  },

  async updatePreferences(userId: string, input: UpdatePreferencesInput) {
    const user = await userRepository.updatePreferences(userId, input);
    return toSafeUser(user);
  },

  async updateProfile(userId: string, input: UpdateProfileInput) {
    const user = await userRepository.updateProfile(userId, input);
    return toSafeUser(user);
  },

  async updateAvatar(userId: string, file: Express.Multer.File | undefined) {
    if (!file) {
      throw AppError.badRequest('Avatar image file is required', undefined, 'FILE_REQUIRED');
    }

    const existing = await userRepository.findById(userId);
    if (!existing) {
      throw AppError.notFound('User not found', 'USER_NOT_FOUND');
    }

    const stored = await storageService.saveFile(file, 'avatars');
    const updated = await userRepository.updateAvatar(userId, stored.url, stored.key);

    if (existing.avatarKey) {
      await storageService.deleteFile(existing.avatarKey);
    }

    return toSafeUser(updated);
  },

  async changePassword(userId: string, input: ChangePasswordInput) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw AppError.notFound('User not found', 'USER_NOT_FOUND');
    }

    const valid = await verifyPassword(input.currentPassword, user.passwordHash);
    if (!valid) {
      throw AppError.badRequest(
        'Current password is incorrect',
        undefined,
        'INVALID_CURRENT_PASSWORD',
      );
    }

    const nextHash = await hashPassword(input.newPassword);
    const updated = await userRepository.updatePassword(userId, nextHash);
    return issueSessionTokens(updated);
  },

  async forgotPassword(input: ForgotPasswordInput) {
    const user = await userRepository.findByEmail(input.email);
    if (!user || !user.isActive) {
      // Prevent account enumeration
      return { sent: true };
    }

    const rawToken = generateOpaqueToken(24);
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    await userRepository.setPasswordResetToken(user.id, tokenHash, expiresAt);

    return {
      sent: true,
      ...(!isProduction ? { devResetToken: rawToken } : {}),
    };
  },

  async resetPassword(input: ResetPasswordInput) {
    const tokenHash = hashToken(input.token);
    const user = await userRepository.findByPasswordResetTokenHash(tokenHash);
    if (!user) {
      throw AppError.badRequest(
        'Reset token is invalid or has expired',
        undefined,
        'INVALID_RESET_TOKEN',
      );
    }

    const nextHash = await hashPassword(input.newPassword);
    await userRepository.updatePassword(user.id, nextHash);
    return { reset: true };
  },

  async resendVerification(userId: string) {
    const user = await userRepository.findById(userId);
    if (!user) {
      throw AppError.notFound('User not found', 'USER_NOT_FOUND');
    }
    if (user.isEmailVerified) {
      return { alreadyVerified: true };
    }

    const rawToken = generateOpaqueToken(24);
    const tokenHash = hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await userRepository.setEmailVerificationToken(user.id, tokenHash, expiresAt);

    return {
      sent: true,
      ...(!isProduction ? { devVerificationToken: rawToken } : {}),
    };
  },

  async verifyEmail(input: VerifyEmailInput) {
    const tokenHash = hashToken(input.token);
    const user = await userRepository.findByEmailVerifyTokenHash(tokenHash);
    if (!user) {
      throw AppError.badRequest(
        'Verification token is invalid or has expired',
        undefined,
        'INVALID_VERIFICATION_TOKEN',
      );
    }

    const updated = await userRepository.markEmailVerified(user.id);
    return toSafeUser(updated);
  },
};
