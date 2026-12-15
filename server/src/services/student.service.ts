import { CourseStatus, NotificationType } from '@prisma/client';
import { catalogRepository } from '../repositories/catalog.repository';
import { notificationRepository } from '../repositories/notification.repository';
import { studentRepository } from '../repositories/student.repository';
import { AppError } from '../utils/AppError';
import type { CreateReviewInput } from '../validators/course.validator';

export const studentService = {
  getDashboard(userId: string) {
    return studentRepository.getStudentDashboard(userId);
  },

  async enrollInCourse(userId: string, courseId: string) {
    const course = await catalogRepository.findCourseById(courseId);
    if (!course || course.status !== CourseStatus.PUBLISHED) {
      throw AppError.notFound('Course not found or not available', 'COURSE_NOT_FOUND');
    }

    const existing = await studentRepository.findEnrollment(userId, courseId);
    if (existing) {
      throw AppError.conflict('You are already enrolled in this course', 'ALREADY_ENROLLED');
    }

    const enrollment = await studentRepository.createEnrollment(userId, courseId);

    await notificationRepository.create({
      userId,
      type: NotificationType.ENROLLMENT,
      title: `Enrolled in ${course.title}`,
      titleMy: `${course.titleMy ?? course.title} သင်တန်းသို့ အပ်နှံပြီးပါပြီ`,
      message: 'You can now open the classroom and start learning.',
      messageMy: 'ယခု စာသင်ခန်းကို ဖွင့်လှစ်၍ စတင်လေ့လာနိုင်ပါပြီ။',
      link: `/student/classroom/${course.id}`,
    });

    return enrollment;
  },

  async submitCourseReview(userId: string, courseId: string, input: CreateReviewInput) {
    const enrollment = await studentRepository.findEnrollment(userId, courseId);
    if (!enrollment) {
      throw AppError.forbidden(
        'You must be enrolled in this course to submit a review',
        'NOT_ENROLLED',
      );
    }

    return studentRepository.upsertReview(userId, courseId, input.rating, input.comment);
  },
};
