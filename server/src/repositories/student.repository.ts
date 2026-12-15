import { CourseStatus } from '@prisma/client';
import { prisma } from '../prisma/client';

export const studentRepository = {
  findEnrollment(userId: string, courseId: string) {
    return prisma.enrollment.findUnique({
      where: {
        userId_courseId: { userId, courseId },
      },
    });
  },

  createEnrollment(userId: string, courseId: string) {
    return prisma.enrollment.create({
      data: {
        userId,
        courseId,
      },
      include: {
        course: {
          select: { id: true, title: true, titleMy: true, slug: true },
        },
      },
    });
  },

  async getStudentDashboard(userId: string) {
    const [enrollments, recentLessons, certificates, recentQuizAttempts, recentSubmissions] =
      await Promise.all([
        prisma.enrollment.findMany({
          where: { userId },
          orderBy: { enrolledAt: 'desc' },
          include: {
            course: {
              select: {
                id: true,
                title: true,
                titleMy: true,
                slug: true,
                subtitle: true,
                subtitleMy: true,
                thumbnailUrl: true,
                level: true,
                durationMinutes: true,
                category: {
                  select: { name: true, nameMy: true, slug: true },
                },
                instructor: {
                  select: { fullName: true },
                },
                sections: {
                  orderBy: { orderIndex: 'asc' },
                  select: {
                    lessons: {
                      orderBy: { orderIndex: 'asc' },
                      select: { id: true, title: true, titleMy: true },
                    },
                  },
                },
              },
            },
          },
        }),
        prisma.lessonProgress.findMany({
          where: { userId },
          orderBy: { updatedAt: 'desc' },
          take: 5,
          include: {
            lesson: {
              select: {
                id: true,
                title: true,
                titleMy: true,
                section: {
                  select: {
                    courseId: true,
                    course: {
                      select: { title: true, titleMy: true, slug: true },
                    },
                  },
                },
              },
            },
          },
        }),
        prisma.certificate.findMany({
          where: { userId },
          orderBy: { issuedAt: 'desc' },
          include: {
            course: { select: { title: true, titleMy: true, slug: true } },
          },
        }),
        prisma.quizAttempt.findMany({
          where: { userId },
          orderBy: { startedAt: 'desc' },
          take: 5,
          include: {
            quiz: {
              select: {
                id: true,
                title: true,
                titleMy: true,
                course: { select: { title: true, titleMy: true, slug: true } },
              },
            },
          },
        }),
        prisma.submission.findMany({
          where: { userId },
          orderBy: { submittedAt: 'desc' },
          take: 5,
          include: {
            assignment: {
              select: {
                id: true,
                title: true,
                titleMy: true,
                course: { select: { title: true, titleMy: true, slug: true } },
              },
            },
          },
        }),
      ]);

    const enrolledCourseIds = enrollments.map((e) => e.courseId);

    const upcomingDeadlines =
      enrolledCourseIds.length > 0
        ? await prisma.assignment.findMany({
            where: {
              courseId: { in: enrolledCourseIds },
              dueDate: { gte: new Date() },
            },
            orderBy: { dueDate: 'asc' },
            take: 5,
            include: {
              course: { select: { id: true, title: true, titleMy: true, slug: true } },
            },
          })
        : [];

    const completedLessonsCount = await prisma.lessonProgress.count({
      where: { userId, isCompleted: true },
    });

    const bookmarkedLessons = await prisma.lessonProgress.findMany({
      where: { userId, isBookmarked: true },
      take: 6,
      include: {
        lesson: {
          select: {
            id: true,
            title: true,
            titleMy: true,
            section: {
              select: {
                courseId: true,
                course: { select: { title: true, titleMy: true, slug: true } },
              },
            },
          },
        },
      },
    });

    // Suggested courses not yet enrolled
    const recommendedCourses = await prisma.course.findMany({
      where: {
        status: CourseStatus.PUBLISHED,
        ...(enrolledCourseIds.length > 0 ? { id: { notIn: enrolledCourseIds } } : {}),
      },
      take: 3,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        titleMy: true,
        slug: true,
        subtitle: true,
        subtitleMy: true,
        level: true,
        durationMinutes: true,
        isFree: true,
        price: true,
        category: { select: { name: true, nameMy: true } },
        instructor: { select: { fullName: true } },
      },
    });

    return {
      summary: {
        enrolledCount: enrollments.length,
        completedCoursesCount: enrollments.filter((e) => e.status === 'COMPLETED').length,
        completedLessonsCount,
        certificatesCount: certificates.length,
      },
      enrollments: enrollments.map((e) => ({
        id: e.id,
        courseId: e.courseId,
        status: e.status,
        progressPercent: e.progressPercent,
        enrolledAt: e.enrolledAt,
        completedAt: e.completedAt,
        course: {
          ...e.course,
          totalLessons: e.course.sections.reduce((acc, s) => acc + s.lessons.length, 0),
          firstLessonId: e.course.sections[0]?.lessons[0]?.id ?? null,
        },
      })),
      continueLearning: recentLessons[0]
        ? {
            lessonId: recentLessons[0].lesson.id,
            lessonTitle: recentLessons[0].lesson.title,
            lessonTitleMy: recentLessons[0].lesson.titleMy,
            courseId: recentLessons[0].lesson.section.courseId,
            courseTitle: recentLessons[0].lesson.section.course.title,
            courseTitleMy: recentLessons[0].lesson.section.course.titleMy,
            courseSlug: recentLessons[0].lesson.section.course.slug,
            watchedSeconds: recentLessons[0].watchedSeconds,
          }
        : null,
      upcomingDeadlines,
      recentActivity: {
        lessons: recentLessons,
        quizAttempts: recentQuizAttempts,
        submissions: recentSubmissions,
      },
      bookmarkedLessons,
      certificates,
      recommendedCourses: recommendedCourses.map((c) => ({ ...c, price: Number(c.price) })),
    };
  },

  upsertReview(userId: string, courseId: string, rating: number, comment?: string) {
    return prisma.review.upsert({
      where: {
        userId_courseId: { userId, courseId },
      },
      update: { rating, comment },
      create: { userId, courseId, rating, comment },
      include: {
        user: { select: { id: true, fullName: true, avatarUrl: true } },
      },
    });
  },
};
