import { CourseStatus } from '@prisma/client';
import { catalogRepository } from '../repositories/catalog.repository';
import { studentRepository } from '../repositories/student.repository';
import { AppError } from '../utils/AppError';
import type { CourseQueryInput } from '../validators/course.validator';

export const courseService = {
  getCategories() {
    return catalogRepository.findCategories();
  },

  listPublishedCourses(query: CourseQueryInput) {
    return catalogRepository.findPublishedCourses(query);
  },

  async getCourseDetailBySlug(slug: string, userId?: string) {
    const course = await catalogRepository.findCourseBySlug(slug);
    if (!course || course.status !== CourseStatus.PUBLISHED) {
      throw AppError.notFound('Course not found', 'COURSE_NOT_FOUND');
    }

    const enrollment = userId
      ? await studentRepository.findEnrollment(userId, course.id)
      : null;

    const ratingCount = course.reviews.length;
    const avgRating =
      ratingCount > 0
        ? Number(
            (
              course.reviews.reduce((sum, r) => sum + r.rating, 0) / ratingCount
            ).toFixed(1),
          )
        : null;

    return {
      ...course,
      price: Number(course.price),
      avgRating,
      reviewCount: ratingCount,
      isEnrolled: Boolean(enrollment),
      enrollment: enrollment
        ? {
            id: enrollment.id,
            status: enrollment.status,
            progressPercent: enrollment.progressPercent,
            enrolledAt: enrollment.enrolledAt,
          }
        : null,
    };
  },
};
