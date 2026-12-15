import { CourseStatus, InstructorApprovalStatus, RoleName } from '@prisma/client';
import { prisma } from '../prisma/client';
import { roleRepository } from '../repositories/role.repository';
import { userRepository } from '../repositories/user.repository';
import { AppError } from '../utils/AppError';
import { toSafeUser } from './auth.service';

export const adminService = {
  async listUsers(search?: string, status?: 'active' | 'banned' | 'pending') {
    const users = await prisma.user.findMany({
      where: {
        ...(search
          ? {
              OR: [
                { fullName: { contains: search, mode: 'insensitive' } },
                { username: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
              ],
            }
          : {}),
        ...(status === 'active' ? { isActive: true } : {}),
        ...(status === 'banned' ? { isActive: false } : {}),
        ...(status === 'pending' ? { instructorStatus: InstructorApprovalStatus.PENDING } : {}),
      },
      include: {
        role: true,
        _count: { select: { enrollments: true, coursesTaught: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return users.map((user) => ({
      ...toSafeUser(user),
      counts: user._count,
    }));
  },

  async setInstructorApproval(userId: string, approval: 'approve' | 'reject') {
    const user = await userRepository.findById(userId);
    if (!user) throw AppError.notFound('User not found', 'USER_NOT_FOUND');
    if (user.role.name !== RoleName.INSTRUCTOR) {
      throw AppError.badRequest('Only instructor accounts can be approved', undefined, 'NOT_INSTRUCTOR');
    }
    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        instructorStatus:
          approval === 'approve' ? InstructorApprovalStatus.APPROVED : InstructorApprovalStatus.REJECTED,
      },
      include: { role: true },
    });
    return toSafeUser(updated);
  },

  async setActive(adminId: string, userId: string, active: boolean) {
    if (adminId === userId) {
      throw AppError.badRequest('You cannot change your own account status', undefined, 'SELF_STATUS_CHANGE');
    }
    const user = await userRepository.findById(userId);
    if (!user) throw AppError.notFound('User not found', 'USER_NOT_FOUND');
    const updated = await prisma.user.update({
      where: { id: userId },
      data: { isActive: active, ...(active ? {} : { refreshTokenHash: null }) },
      include: { role: true },
    });
    return toSafeUser(updated);
  },

  async setRole(adminId: string, userId: string, role: RoleName) {
    if (adminId === userId) {
      throw AppError.badRequest('You cannot change your own role', undefined, 'SELF_ROLE_CHANGE');
    }
    const target = await userRepository.findById(userId);
    if (!target) throw AppError.notFound('User not found', 'USER_NOT_FOUND');
    const roleRecord = await roleRepository.findByName(role);
    if (!roleRecord) throw AppError.badRequest('Role is not available', undefined, 'ROLE_NOT_FOUND');
    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        roleId: roleRecord.id,
        instructorStatus: role === RoleName.INSTRUCTOR ? target.instructorStatus : InstructorApprovalStatus.NONE,
      },
      include: { role: true },
    });
    return toSafeUser(updated);
  },

  async listCourses(status?: CourseStatus) {
    const courses = await prisma.course.findMany({
      where: status ? { status } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        instructor: { select: { id: true, fullName: true, username: true, email: true } },
        category: { select: { id: true, name: true, nameMy: true } },
        _count: { select: { sections: true, enrollments: true } },
      },
    });
    return courses.map((course) => ({ ...course, price: Number(course.price) }));
  },

  async setCourseStatus(courseId: string, status: CourseStatus) {
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) throw AppError.notFound('Course not found', 'COURSE_NOT_FOUND');
    const updated = await prisma.course.update({
      where: { id: courseId },
      data: { status },
      include: { instructor: { select: { fullName: true } }, category: { select: { name: true } } },
    });
    return { ...updated, price: Number(updated.price) };
  },
};
