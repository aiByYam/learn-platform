import { Router } from 'express';
import { adminController } from '../controllers/admin.controller';
import { authenticate } from '../middleware/auth';
import { authorize } from '../middleware/rbac';
import { validateRequest } from '../middleware/validate';
import {
  adminUserIdParamSchema,
  adminUsersQuerySchema,
  adminCourseStatusBodySchema,
  adminCoursesQuerySchema,
  adminCourseIdParamSchema,
  instructorApprovalBodySchema,
  userRoleBodySchema,
  userStatusBodySchema,
} from '../validators/admin.validator';

const router = Router();
router.use(authenticate, authorize('ADMIN'));
router.get('/users', validateRequest({ query: adminUsersQuerySchema }), adminController.listUsers);
router.get('/courses', validateRequest({ query: adminCoursesQuerySchema }), adminController.listCourses);
router.patch('/courses/:courseId/status', validateRequest({ params: adminCourseIdParamSchema, body: adminCourseStatusBodySchema }), adminController.setCourseStatus);
router.patch('/users/:userId/approval', validateRequest({ params: adminUserIdParamSchema, body: instructorApprovalBodySchema }), adminController.approveInstructor);
router.patch('/users/:userId/status', validateRequest({ params: adminUserIdParamSchema, body: userStatusBodySchema }), adminController.setActive);
router.patch('/users/:userId/role', validateRequest({ params: adminUserIdParamSchema, body: userRoleBodySchema }), adminController.setRole);
export default router;
