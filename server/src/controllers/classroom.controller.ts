import type { Request, Response } from 'express';
import { classroomService } from '../services/classroom.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/response';
import type {
  CreateLessonCommentInput,
  UpdateLessonProgressInput,
} from '../validators/classroom.validator';

export const classroomController = {
  getClassroom: asyncHandler(async (req: Request, res: Response) => {
    const classroom = await classroomService.getClassroom(
      String(req.params.courseId),
      req.user!.id,
      req.user!.role,
    );
    sendSuccess(res, classroom);
  }),

  updateLessonProgress: asyncHandler(async (req: Request, res: Response) => {
    const result = await classroomService.updateLessonProgress(
      String(req.params.lessonId),
      req.user!.id,
      req.user!.role,
      req.body as UpdateLessonProgressInput,
    );
    sendSuccess(res, result);
  }),

  listComments: asyncHandler(async (req: Request, res: Response) => {
    const comments = await classroomService.listLessonComments(
      String(req.params.lessonId),
      req.user!.id,
      req.user!.role,
    );
    sendSuccess(res, { comments });
  }),

  createComment: asyncHandler(async (req: Request, res: Response) => {
    const comment = await classroomService.createLessonComment(
      String(req.params.lessonId),
      req.user!.id,
      req.user!.role,
      req.body as CreateLessonCommentInput,
    );
    sendSuccess(res, { comment }, 201);
  }),
};
