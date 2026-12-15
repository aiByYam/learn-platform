import { z } from 'zod';

export const lessonIdParamSchema = z.object({
  lessonId: z.string().trim().min(1),
});

export const updateLessonProgressBodySchema = z.object({
  isCompleted: z.boolean().optional(),
  watchedSeconds: z.coerce.number().int().min(0).optional(),
  notes: z.string().max(10000).optional().nullable(),
  isBookmarked: z.boolean().optional(),
});

export const createLessonCommentBodySchema = z.object({
  content: z.string().trim().min(1, 'Comment cannot be empty').max(2000),
  parentId: z.string().trim().min(1).optional(),
});

export type UpdateLessonProgressInput = z.infer<typeof updateLessonProgressBodySchema>;
export type CreateLessonCommentInput = z.infer<typeof createLessonCommentBodySchema>;
