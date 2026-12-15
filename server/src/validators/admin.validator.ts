import { z } from 'zod';

export const adminUsersQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: z.enum(['active', 'banned', 'pending']).optional(),
});
export const adminUserIdParamSchema = z.object({ userId: z.string().min(1) });
export const instructorApprovalBodySchema = z.object({ action: z.enum(['approve', 'reject']) });
export const userStatusBodySchema = z.object({ active: z.boolean() });
export const userRoleBodySchema = z.object({ role: z.enum(['STUDENT', 'INSTRUCTOR', 'ADMIN']) });
