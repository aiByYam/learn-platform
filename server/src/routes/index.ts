import { Router } from 'express';
import authRoutes from './auth.routes';
import adminRoutes from './admin.routes';
import classroomRoutes from './classroom.routes';
import courseRoutes from './course.routes';
import healthRoutes from './health.routes';
import notificationRoutes from './notification.routes';
import publicRoutes from './public.routes';
import studentRoutes from './student.routes';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/admin', adminRoutes);
router.use('/public', publicRoutes);
router.use('/courses', courseRoutes);
router.use('/student', studentRoutes);
router.use('/classroom', classroomRoutes);
router.use('/notifications', notificationRoutes);

export default router;
