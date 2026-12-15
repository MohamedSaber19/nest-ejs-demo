import { BadRequestException } from '@nestjs/common';
import type { MulterOptions } from '@nestjs/platform-express/multer/interfaces/multer-options.interface';
import { diskStorage } from 'multer';
import { extname } from 'path';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB

// The extension decides the content type the file is later served with.
// SVG is left out on purpose because it can contain scripts.
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.avif'];

export const imageUploadOptions: MulterOptions = {
  storage: diskStorage({
    destination: './public/uploads',
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const originalName = file.originalname.replace(/\s+/g, '-');
      cb(null, `${uniqueSuffix}-${originalName}`);
    },
  }),
  limits: { fileSize: MAX_IMAGE_SIZE },
  fileFilter: (req, file, cb) => {
    const extension = extname(file.originalname).toLowerCase();
    if (
      ALLOWED_EXTENSIONS.includes(extension) &&
      file.mimetype.startsWith('image/')
    ) {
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
