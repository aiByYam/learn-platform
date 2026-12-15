import { Router } from 'express';
import { courseController } from '../controllers/course.controller';
import { authenticate, optionalAuthenticate } from '../middleware/auth';
import { requireApprovedInstructor } from '../middleware/rbac';
import { validateRequest } from '../middleware/validate';
import {
  courseIdParamSchema,
  courseQuerySchema,
  courseSlugParamSchema,
  createReviewBodySchema,
  createCourseBodySchema,
  createSectionBodySchema,
} from '../validators/course.validator';

const router = Router();

router.get('/categories', courseController.getCategories);

router.get('/mine', authenticate, requireApprovedInstructor, courseController.listInstructorCourses);

router.post(
  '/',
  authenticate,
  requireApprovedInstructor,
  validateRequest({ body: createCourseBodySchema }),
  courseController.createCourse,
);

router.post(
  '/:courseId/sections',
  authenticate,
  requireApprovedInstructor,
  validateRequest({ params: courseIdParamSchema, body: createSectionBodySchema }),
  courseController.createSection,
);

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
