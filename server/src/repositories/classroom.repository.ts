import { EnrollmentStatus } from '@prisma/client';
import { prisma } from '../prisma/client';

export const classroomRepository = {
  async getCourseClassroom(courseId: string, userId: string) {
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      select: {
        id: true,
        title: true,
        titleMy: true,
        slug: true,
        instructorId: true,
        instructor: {
          select: { id: true, fullName: true, avatarUrl: true },
        },
        sections: {
          orderBy: { orderIndex: 'asc' },
          include: {
            lessons: {
              orderBy: { orderIndex: 'asc' },
              include: {
                progress: {
                  where: { userId },
                  take: 1,
                },
              },
            },
          },
        },
        quizzes: {
          where: { isPublished: true },
          select: { id: true, title: true, titleMy: true, passingScore: true },
        },
        assignments: {
          select: { id: true, title: true, titleMy: true, dueDate: true },
        },
      },
    });

    return course;
  },

  findLessonWithCourse(lessonId: string) {
    return prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        section: {
          include: {
            course: {
              select: { id: true, instructorId: true, status: true },
            },
          },
        },
      },
    });
  },

  async upsertLessonProgress(
    userId: string,
    lessonId: string,
    data: {
      isCompleted?: boolean;
      watchedSeconds?: number;
      notes?: string | null;
      isBookmarked?: boolean;
    },
  ) {
    const completedAt =
      data.isCompleted === true ? new Date() : data.isCompleted === false ? null : undefined;

    return prisma.lessonProgress.upsert({
      where: {
        userId_lessonId: { userId, lessonId },
      },
      update: {
        ...(data.isCompleted !== undefined ? { isCompleted: data.isCompleted, completedAt } : {}),
        ...(data.watchedSeconds !== undefined ? { watchedSeconds: data.watchedSeconds } : {}),
        ...(data.notes !== undefined ? { notes: data.notes } : {}),
        ...(data.isBookmarked !== undefined ? { isBookmarked: data.isBookmarked } : {}),
      },
      create: {
        userId,
        lessonId,
        isCompleted: data.isCompleted ?? false,
        completedAt: data.isCompleted ? new Date() : null,
        watchedSeconds: data.watchedSeconds ?? 0,
        notes: data.notes ?? null,
        isBookmarked: data.isBookmarked ?? false,
      },
    });
  },

  async recalculateEnrollmentProgress(userId: string, courseId: string) {
    const totalLessons = await prisma.lesson.count({
      where: { section: { courseId } },
    });

    if (totalLessons === 0) {
      return 0;
    }

    const completedLessons = await prisma.lessonProgress.count({
      where: {
        userId,
        isCompleted: true,
        lesson: { section: { courseId } },
      },
    });

    const progressPercent = Math.round((completedLessons / totalLessons) * 100);
    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId, courseId } },
    });

    if (enrollment) {
      const isComplete = progressPercent >= 100;
      await prisma.enrollment.update({
        where: { id: enrollment.id },
        data: {
          progressPercent,
          status: isComplete ? EnrollmentStatus.COMPLETED : EnrollmentStatus.ACTIVE,
          completedAt: isComplete ? enrollment.completedAt ?? new Date() : null,
        },
      });
    }

    return progressPercent;
  },

  listLessonComments(lessonId: string) {
    return prisma.lessonComment.findMany({
      where: { lessonId, parentId: null },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { id: true, fullName: true, avatarUrl: true, role: { select: { name: true } } },
        },
        replies: {
          orderBy: { createdAt: 'asc' },
          include: {
            user: {
              select: { id: true, fullName: true, avatarUrl: true, role: { select: { name: true } } },
            },
          },
        },
      },
    });
  },

  createLessonComment(data: {
    lessonId: string;
    userId: string;
    content: string;
    parentId?: string;
  }) {
    return prisma.lessonComment.create({
      data,
      include: {
        user: {
          select: { id: true, fullName: true, avatarUrl: true, role: { select: { name: true } } },
        },
      },
    });
  },
};
