import { Router } from 'express';
import { classroomController } from '../controllers/classroom.controller';
import { authenticate } from '../middleware/auth';
import { validateRequest } from '../middleware/validate';
import {
  createLessonCommentBodySchema,
  lessonIdParamSchema,
  updateLessonProgressBodySchema,
} from '../validators/classroom.validator';
import { courseIdParamSchema } from '../validators/course.validator';

const router = Router();

router.use(authenticate);

router.get(
  '/courses/:courseId',
  validateRequest({ params: courseIdParamSchema }),
  classroomController.getClassroom,
);

router.patch(
  '/lessons/:lessonId/progress',
  validateRequest({
    params: lessonIdParamSchema,
    body: updateLessonProgressBodySchema,
  }),
  classroomController.updateLessonProgress,
);

router.get(
  '/lessons/:lessonId/comments',
  validateRequest({ params: lessonIdParamSchema }),
  classroomController.listComments,
);

router.post(
  '/lessons/:lessonId/comments',
  validateRequest({
    params: lessonIdParamSchema,
    body: createLessonCommentBodySchema,
  }),
  classroomController.createComment,
);

export default router;
