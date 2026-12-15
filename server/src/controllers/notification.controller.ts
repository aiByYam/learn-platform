import type { Request, Response } from 'express';
import { notificationService } from '../services/notification.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/response';

export const notificationController = {
  list: asyncHandler(async (req: Request, res: Response) => {
    const data = await notificationService.listForUser(req.user!.id);
    sendSuccess(res, data);
  }),

  markRead: asyncHandler(async (req: Request, res: Response) => {
    const data = await notificationService.markAsRead(String(req.params.id), req.user!.id);
    sendSuccess(res, data);
  }),

  markAllRead: asyncHandler(async (req: Request, res: Response) => {
    const data = await notificationService.markAllAsRead(req.user!.id);
    sendSuccess(res, data);
  }),
};
