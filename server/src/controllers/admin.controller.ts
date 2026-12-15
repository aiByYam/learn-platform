import type { Request, Response } from 'express';
import { adminService } from '../services/admin.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/response';

export const adminController = {
  listUsers: asyncHandler(async (req: Request, res: Response) => {
    const users = await adminService.listUsers(req.query.search as string | undefined, req.query.status as 'active' | 'banned' | 'pending' | undefined);
    sendSuccess(res, { users });
  }),
  approveInstructor: asyncHandler(async (req: Request, res: Response) => {
    const user = await adminService.setInstructorApproval(String(req.params.userId), req.body.action);
    sendSuccess(res, { user }, 200, `Instructor ${req.body.action}d`);
  }),
  setActive: asyncHandler(async (req: Request, res: Response) => {
    const user = await adminService.setActive(req.user!.id, String(req.params.userId), req.body.active);
    sendSuccess(res, { user }, 200, req.body.active ? 'User unbanned' : 'User banned');
  }),
  setRole: asyncHandler(async (req: Request, res: Response) => {
    const user = await adminService.setRole(req.user!.id, String(req.params.userId), req.body.role);
    sendSuccess(res, { user }, 200, 'User role updated');
  }),
};
