import { BadRequestException } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { diskStorage } from 'multer';
import { extname } from 'path';

export const UPLOADS_DIR = './public/uploads';

export const MAX_IMAGE_SIZE_MB = 5;

// The extension decides the content type the file is later served with.
// SVG is left out on purpose because it can contain scripts.
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.avif'];

export const imageUploadOptions: MulterOptions = {
  storage: diskStorage({
    destination: UPLOADS_DIR,
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const originalName = file.originalname.replace(/\s+/g, '-');
      cb(null, `${uniqueSuffix}-${originalName}`);
    },
  }),
  limits: { fileSize: MAX_IMAGE_SIZE_MB * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const extension = extname(file.originalname).toLowerCase();
    if (ALLOWED_EXTENSIONS.includes(extension)) {
      cb(null, true);
    } else {
      cb(
        new BadRequestException(
          `Image must be one of: ${ALLOWED_EXTENSIONS.join(', ')}`,
        ),
        false,
      );
    }
  },
};
