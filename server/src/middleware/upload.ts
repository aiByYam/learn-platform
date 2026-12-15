import multer from 'multer';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

const IMAGE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const RESOURCE_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/zip',
  'text/plain',
]);
const VIDEO_MIME_TYPES = new Set(['video/mp4', 'video/webm', 'video/ogg']);

function createUploadMiddleware(allowedMimes: Set<string>, maxSizeMb: number) {
  return multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: maxSizeMb * 1024 * 1024,
      files: 1,
    },
    fileFilter: (_req, file, cb) => {
      if (!allowedMimes.has(file.mimetype)) {
        cb(
          AppError.badRequest(
            `Unsupported file type: ${file.mimetype}`,
            undefined,
            'INVALID_FILE_TYPE',
          ),
        );
        return;
      }
      cb(null, true);
    },
  });
}

export const uploadImage = createUploadMiddleware(IMAGE_MIME_TYPES, env.MAX_AVATAR_SIZE_MB);
export const uploadResource = createUploadMiddleware(RESOURCE_MIME_TYPES, env.MAX_RESOURCE_SIZE_MB);
export const uploadVideo = createUploadMiddleware(VIDEO_MIME_TYPES, env.MAX_VIDEO_SIZE_MB);
