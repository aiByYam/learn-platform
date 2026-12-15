import type { Request, Response } from 'express';
import { publicService } from '../services/public.service';
import { asyncHandler } from '../utils/asyncHandler';
import { sendSuccess } from '../utils/response';

export const publicController = {
  landingOverview: asyncHandler(async (_req: Request, res: Response) => {
    const overview = await publicService.getLandingOverview();
    sendSuccess(res, overview);
  }),
};
