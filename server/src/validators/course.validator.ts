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

export const createCourseBodySchema = z.object({
  title: z.string().trim().min(3).max(120),
  subtitle: z.string().trim().max(180).optional().nullable(),
  description: z.string().trim().min(20).max(10000),
  categoryId: z.string().trim().min(1),
  level: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED']).default('BEGINNER'),
  language: z.enum(['en', 'my']).default('en'),
  isFree: z.boolean().default(true),
  price: z.coerce.number().min(0).max(100000).default(0),
});

export const createSectionBodySchema = z.object({
  title: z.string().trim().min(2).max(160),
  titleMy: z.string().trim().max(160).optional().nullable(),
  orderIndex: z.coerce.number().int().min(1).optional(),
});

export type CourseQueryInput = z.infer<typeof courseQuerySchema>;
export type CreateReviewInput = z.infer<typeof createReviewBodySchema>;
export type CreateCourseInput = z.infer<typeof createCourseBodySchema>;
export type CreateSectionInput = z.infer<typeof createSectionBodySchema>;
