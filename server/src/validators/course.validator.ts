import { z } from 'zod';

export const courseQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  category: z.string().trim().max(80).optional(),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).optional(),
  language: z.enum(['en', 'my']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(24).default(12),
});

export const courseSlugParamSchema = z.object({
  slug: z.string().trim().min(1),
});

export const courseIdParamSchema = z.object({
  courseId: z.string().trim().min(1),
});

export const createReviewBodySchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().max(1000).optional(),
});

export type CourseQueryInput = z.infer<typeof courseQuerySchema>;
export type CreateReviewInput = z.infer<typeof createReviewBodySchema>;
