import type { Request, Response } from 'express';
import { studentService } from '../services/student.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/response';

export const studentController = {
  getDashboard: asyncHandler(async (req: Request, res: Response) => {
    const dashboard = await studentService.getDashboard(req.user!.id);
    sendSuccess(res, dashboard);
  }),
};
