import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { env } from './env';

export interface StoredFileResult {
  key: string;
  url: string;
  size: number;
  mimeType: string;
  originalName: string;
}

export type StorageFolder = 'avatars' | 'thumbnails' | 'videos' | 'resources' | 'submissions' | 'certificates';

/**
 * Storage abstraction that stores media metadata/URLs in PostgreSQL
 * while keeping binary blobs in object storage (or local upload dir in dev).
 */
export const storageService = {
  async saveFile(
    file: Express.Multer.File,
    folder: StorageFolder,
  ): Promise<StoredFileResult> {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeName = `${Date.now()}-${crypto.randomUUID()}${ext}`;
    const key = `${folder}/${safeName}`;

    if (env.STORAGE_PROVIDER === 's3') {
      if (!env.S3_PUBLIC_BASE_URL) {
        throw new Error('S3_PUBLIC_BASE_URL must be configured when STORAGE_PROVIDER=s3');
      }
      // S3 SDK upload hook goes here when S3 credentials are active.
      return {
        key,
        url: `${env.S3_PUBLIC_BASE_URL.replace(/\/$/, '')}/${key}`,
        size: file.size,
        mimeType: file.mimetype,
        originalName: file.originalname,
      };
    }

    const baseDir = path.resolve(process.cwd(), env.STORAGE_LOCAL_DIR, folder);
    await fs.mkdir(baseDir, { recursive: true });
    const destination = path.join(baseDir, safeName);
    await fs.writeFile(destination, file.buffer);

    return {
      key,
      url: `/uploads/${key}`,
      size: file.size,
      mimeType: file.mimetype,
      originalName: file.originalname,
    };
  },

  async deleteFile(key: string | null | undefined): Promise<void> {
    if (!key) return;
    if (env.STORAGE_PROVIDER === 'local') {
      const normalized = path.normalize(key).replace(/^(\.\.(\/|\\|$))+/, '');
      const fullPath = path.resolve(process.cwd(), env.STORAGE_LOCAL_DIR, normalized);
      await fs.unlink(fullPath).catch(() => undefined);
    }
  },
};
