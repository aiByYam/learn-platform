import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { RoleName } from '@prisma/client';
import { AppError } from '../utils/AppError';

export function authorize(...allowedRoles: RoleName[]): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(AppError.unauthorized('Authentication required', 'UNAUTHORIZED'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        AppError.forbidden(
          'You do not have permission to perform this action',
          'FORBIDDEN_ROLE',
        ),
      );
    }

    next();
  };
}

export function requireApprovedInstructor(
  req: Request,
  _res: Response,
  next: NextFunction,
): void {
  if (!req.user) {
    return next(AppError.unauthorized('Authentication required', 'UNAUTHORIZED'));
  }

  if (req.user.role === RoleName.ADMIN) {
    return next();
  }

  if (req.user.role !== RoleName.INSTRUCTOR || req.user.instructorStatus !== 'APPROVED') {
    return next(
      AppError.forbidden(
        'Approved instructor status is required to manage courses',
        'INSTRUCTOR_NOT_APPROVED',
      ),
    );
  }

  next();
}
