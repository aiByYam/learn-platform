import { Router } from 'express';
import { courseController } from '../controllers/course.controller';
import { authenticate, optionalAuthenticate } from '../middleware/auth';
import { validateRequest } from '../middleware/validate';
import {
  courseIdParamSchema,
  courseQuerySchema,
  courseSlugParamSchema,
  createReviewBodySchema,
} from '../validators/course.validator';

const router = Router();

router.get('/categories', courseController.getCategories);

router.get(
  '/',
  validateRequest({ query: courseQuerySchema }),
  courseController.listCourses,
);

router.get(
  '/:slug',
  optionalAuthenticate,
  validateRequest({ params: courseSlugParamSchema }),
  courseController.getCourseBySlug,
);

router.post(
  '/:courseId/enroll',
  authenticate,
  validateRequest({ params: courseIdParamSchema }),
  courseController.enroll,
);

router.post(
  '/:courseId/reviews',
  authenticate,
  validateRequest({ params: courseIdParamSchema, body: createReviewBodySchema }),
  courseController.submitReview,
);

export default router;
