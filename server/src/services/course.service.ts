import { CourseLevel, CourseStatus } from '@prisma/client';
import { catalogRepository } from '../repositories/catalog.repository';
import { studentRepository } from '../repositories/student.repository';
import { prisma } from '../prisma/client';
import { AppError } from '../utils/AppError';
import type { CourseQueryInput, CreateCourseInput, CreateSectionInput } from '../validators/course.validator';

function makeSlug(title: string): string {
  return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70);
}

export const courseService = {
  getCategories() {
    return catalogRepository.findCategories();
  },

  listPublishedCourses(query: CourseQueryInput) {
    return catalogRepository.findPublishedCourses(query);
  },

  async listInstructorCourses(instructorId: string) {
    const courses = await prisma.course.findMany({
      where: { instructorId },
      orderBy: { createdAt: 'desc' },
      include: {
        category: { select: { id: true, name: true, nameMy: true } },
        sections: {
          orderBy: { orderIndex: 'asc' },
          select: { id: true, title: true, titleMy: true, orderIndex: true, _count: { select: { lessons: true } } },
        },
        _count: { select: { sections: true, enrollments: true } },
      },
    });
    return courses.map((course) => ({ ...course, price: Number(course.price) }));
  },

  async createCourse(instructorId: string, input: CreateCourseInput) {
    const category = await prisma.category.findUnique({ where: { id: input.categoryId } });
    if (!category) throw AppError.badRequest('A valid category is required', undefined, 'CATEGORY_NOT_FOUND');

    const baseSlug = makeSlug(input.title) || `course-${Date.now()}`;
    let slug = baseSlug;
    let suffix = 2;
    while (await prisma.course.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    const course = await prisma.course.create({
      data: {
        title: input.title,
        subtitle: input.subtitle || null,
        description: input.description,
        slug,
        categoryId: input.categoryId,
        instructorId,
        level: input.level as CourseLevel,
        language: input.language,
        isFree: input.isFree,
        price: input.isFree ? 0 : input.price,
        status: CourseStatus.DRAFT,
      },
      include: { category: { select: { id: true, name: true, nameMy: true } } },
    });
    return { ...course, price: Number(course.price) };
  },

  async createSection(instructorId: string, courseId: string, input: CreateSectionInput) {
    const course = await prisma.course.findFirst({ where: { id: courseId, instructorId } });
    if (!course) throw AppError.notFound('Course not found', 'COURSE_NOT_FOUND');
    const last = await prisma.courseSection.findFirst({ where: { courseId }, orderBy: { orderIndex: 'desc' } });
    return prisma.courseSection.create({
      data: {
        courseId,
        title: input.title,
        titleMy: input.titleMy || null,
        orderIndex: input.orderIndex ?? (last?.orderIndex ?? 0) + 1,
      },
    });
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
