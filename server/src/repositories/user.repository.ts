import { InstructorApprovalStatus, Prisma } from '@prisma/client';
import { prisma } from '../prisma/client';

export const userWithRoleInclude = {
  role: true,
} satisfies Prisma.UserInclude;

export type UserWithRole = Prisma.UserGetPayload<{
  include: typeof userWithRoleInclude;
}>;

export const userRepository = {
  findById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      include: userWithRoleInclude,
    });
  },

  findByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: userWithRoleInclude,
    });
  },

  findByEmailOrUsername(identifier: string) {
    return prisma.user.findFirst({
      where: {
        OR: [
          { email: identifier.toLowerCase() },
          { username: identifier.toLowerCase() },
        ],
      },
      include: userWithRoleInclude,
    });
  },

  findExistingByEmailOrUsername(email: string, username: string) {
    return prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
      select: {
        id: true,
        email: true,
        username: true,
      },
    });
  },

  findByPasswordResetTokenHash(tokenHash: string) {
    return prisma.user.findFirst({
      where: {
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: { gt: new Date() },
      },
      include: userWithRoleInclude,
    });
  },

  findByEmailVerifyTokenHash(tokenHash: string) {
    return prisma.user.findFirst({
      where: {
        emailVerifyTokenHash: tokenHash,
        emailVerifyExpiresAt: { gt: new Date() },
      },
      include: userWithRoleInclude,
    });
  },

  create(data: {
    username: string;
    email: string;
    passwordHash: string;
    fullName: string;
    roleId: string;
    instructorStatus: InstructorApprovalStatus;
    languagePreference: string;
    emailVerifyTokenHash?: string;
    emailVerifyExpiresAt?: Date;
  }) {
    return prisma.user.create({
      data,
      include: userWithRoleInclude,
    });
  },

  updateRefreshTokenHash(userId: string, refreshTokenHash: string | null) {
    return prisma.user.update({
      where: { id: userId },
      data: { refreshTokenHash },
    });
  },

  updatePreferences(
    userId: string,
    data: { languagePreference?: string; themePreference?: string },
  ) {
    return prisma.user.update({
      where: { id: userId },
      data,
      include: userWithRoleInclude,
    });
  },

  updateProfile(
    userId: string,
    data: {
      fullName: string;
      bio?: string | null;
      languagePreference?: string;
      themePreference?: string;
    },
  ) {
    return prisma.user.update({
      where: { id: userId },
      data,
      include: userWithRoleInclude,
    });
  },

  updateAvatar(userId: string, avatarUrl: string, avatarKey: string) {
    return prisma.user.update({
      where: { id: userId },
      data: { avatarUrl, avatarKey },
      include: userWithRoleInclude,
    });
  },

  updatePassword(userId: string, passwordHash: string) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        passwordHash,
        refreshTokenHash: null,
        passwordResetTokenHash: null,
        passwordResetExpiresAt: null,
      },
      include: userWithRoleInclude,
    });
  },

  setPasswordResetToken(userId: string, tokenHash: string, expiresAt: Date) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: expiresAt,
      },
    });
  },

  setEmailVerificationToken(userId: string, tokenHash: string, expiresAt: Date) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        emailVerifyTokenHash: tokenHash,
        emailVerifyExpiresAt: expiresAt,
      },
    });
  },

  markEmailVerified(userId: string) {
    return prisma.user.update({
      where: { id: userId },
      data: {
        isEmailVerified: true,
        emailVerifyTokenHash: null,
        emailVerifyExpiresAt: null,
      },
      include: userWithRoleInclude,
    });
  },
};
