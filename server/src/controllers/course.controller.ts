import type { Request, Response } from 'express';
import { courseService } from '../services/course.service';
import { studentService } from '../services/student.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/response';
import type { CourseQueryInput, CreateCourseInput, CreateReviewInput, CreateSectionInput } from '../validators/course.validator';

export const courseController = {
  getCategories: asyncHandler(async (_req: Request, res: Response) => {
    const categories = await courseService.getCategories();
    sendSuccess(res, { categories });
  }),

  listCourses: asyncHandler(async (req: Request, res: Response) => {
    const result = await courseService.listPublishedCourses(
      req.query as unknown as CourseQueryInput,
    );
    sendSuccess(res, result);
  }),

  listInstructorCourses: asyncHandler(async (req: Request, res: Response) => {
    const courses = await courseService.listInstructorCourses(req.user!.id);
    sendSuccess(res, { courses });
  }),

  createCourse: asyncHandler(async (req: Request, res: Response) => {
    const course = await courseService.createCourse(req.user!.id, req.body as CreateCourseInput);
    sendSuccess(res, { course }, 201, 'Course draft created');
  }),

  createSection: asyncHandler(async (req: Request, res: Response) => {
    const section = await courseService.createSection(
      req.user!.id,
      String(req.params.courseId),
      req.body as CreateSectionInput,
    );
    sendSuccess(res, { section }, 201, 'Course section created');
  }),

  getCourseBySlug: asyncHandler(async (req: Request, res: Response) => {
    const course = await courseService.getCourseDetailBySlug(
      String(req.params.slug),
      req.user?.id,
    );
    sendSuccess(res, { course });
  }),

  enroll: asyncHandler(async (req: Request, res: Response) => {
    const enrollment = await studentService.enrollInCourse(
      req.user!.id,
      String(req.params.courseId),
    );
    sendSuccess(res, { enrollment }, 201, 'Enrolled successfully');
  }),

  submitReview: asyncHandler(async (req: Request, res: Response) => {
    const review = await studentService.submitCourseReview(
      req.user!.id,
      String(req.params.courseId),
      req.body as CreateReviewInput,
    );
    sendSuccess(res, { review }, 201, 'Review saved');
  }),
};
