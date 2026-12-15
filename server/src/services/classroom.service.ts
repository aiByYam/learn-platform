import { RoleName } from '@prisma/client';
import { classroomRepository } from '../repositories/classroom.repository';
import { studentRepository } from '../repositories/student.repository';
import { AppError } from '../utils/AppError';
import type {
  CreateLessonCommentInput,
  UpdateLessonProgressInput,
} from '../validators/classroom.validator';

async function assertClassroomAccess(
  courseId: string,
  userId: string,
  role: RoleName,
  instructorId: string,
) {
  if (role === RoleName.ADMIN || instructorId === userId) {
    return;
  }

  const enrollment = await studentRepository.findEnrollment(userId, courseId);
  if (!enrollment) {
    throw AppError.forbidden(
      'Enroll in this course to access classroom materials',
      'CLASSROOM_ACCESS_DENIED',
    );
  }
}

export const classroomService = {
  async getClassroom(courseId: string, userId: string, role: RoleName) {
    const course = await classroomRepository.getCourseClassroom(courseId, userId);
    if (!course) {
      throw AppError.notFound('Course not found', 'COURSE_NOT_FOUND');
    }

    await assertClassroomAccess(course.id, userId, role, course.instructorId);

    const enrollment = await studentRepository.findEnrollment(userId, course.id);

    const sections = course.sections.map((section) => ({
      id: section.id,
      title: section.title,
      titleMy: section.titleMy,
      orderIndex: section.orderIndex,
      lessons: section.lessons.map((lesson) => {
        const prog = lesson.progress[0] ?? null;
        return {
          id: lesson.id,
          title: lesson.title,
          titleMy: lesson.titleMy,
          content: lesson.content,
          contentMy: lesson.contentMy,
          videoUrl: lesson.videoUrl,
          durationSeconds: lesson.durationSeconds,
          resourceUrl: lesson.resourceUrl,
          resourceName: lesson.resourceName,
          orderIndex: lesson.orderIndex,
          isFreePreview: lesson.isFreePreview,
          progress: prog
            ? {
                isCompleted: prog.isCompleted,
                watchedSeconds: prog.watchedSeconds,
                notes: prog.notes ?? '',
                isBookmarked: prog.isBookmarked,
                completedAt: prog.completedAt,
              }
            : {
                isCompleted: false,
                watchedSeconds: 0,
                notes: '',
                isBookmarked: false,
                completedAt: null,
              },
        };
      }),
    }));

    return {
      course: {
        id: course.id,
        title: course.title,
        titleMy: course.titleMy,
        slug: course.slug,
        instructor: course.instructor,
      },
      progressPercent: enrollment?.progressPercent ?? 0,
      enrollmentStatus: enrollment?.status ?? 'ACTIVE',
      sections,
      quizzes: course.quizzes,
      assignments: course.assignments,
    };
  },

  async updateLessonProgress(
    lessonId: string,
    userId: string,
    role: RoleName,
    input: UpdateLessonProgressInput,
  ) {
    const lesson = await classroomRepository.findLessonWithCourse(lessonId);
    if (!lesson) {
      throw AppError.notFound('Lesson not found', 'LESSON_NOT_FOUND');
    }

    const course = lesson.section.course;
    await assertClassroomAccess(course.id, userId, role, course.instructorId);

    const progress = await classroomRepository.upsertLessonProgress(userId, lessonId, input);
    const progressPercent = await classroomRepository.recalculateEnrollmentProgress(
      userId,
      course.id,
    );

    return {
      progress,
      courseProgressPercent: progressPercent,
    };
  },

  async listLessonComments(lessonId: string, userId: string, role: RoleName) {
    const lesson = await classroomRepository.findLessonWithCourse(lessonId);
    if (!lesson) {
      throw AppError.notFound('Lesson not found', 'LESSON_NOT_FOUND');
    }

    const course = lesson.section.course;
    await assertClassroomAccess(course.id, userId, role, course.instructorId);

    return classroomRepository.listLessonComments(lessonId);
  },

  async createLessonComment(
    lessonId: string,
    userId: string,
    role: RoleName,
    input: CreateLessonCommentInput,
  ) {
    const lesson = await classroomRepository.findLessonWithCourse(lessonId);
    if (!lesson) {
      throw AppError.notFound('Lesson not found', 'LESSON_NOT_FOUND');
    }

    const course = lesson.section.course;
    await assertClassroomAccess(course.id, userId, role, course.instructorId);

    return classroomRepository.createLessonComment({
      lessonId,
      userId,
      content: input.content,
      parentId: input.parentId,
    });
  },
};
