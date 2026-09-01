import fs from 'fs';
import multer from 'multer';
import path from 'path';

const ALLOWED_MIMES = new Set(['image/png', 'image/jpg', 'image/jpeg', 'image/gif', 'image/svg+xml']);

function generateUniqueFileName(fileName: string) {
  return `${Math.round(Math.random() * 1e9)}${path.extname(fileName)}`;
}

const tempDir = path.join(
  __dirname,
  '../',
  process.env.UPLOAD_PATH_TEMP ?? 'temp',
);
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination(_req, _file, callback) {
      callback(null, tempDir);
    },
    filename: (_req, file, callback) => {
      callback(null, generateUniqueFileName(file.originalname));
    },
  }),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (_req, file, callback) => (ALLOWED_MIMES.has(file.mimetype)
    ? callback(null, true)
    : callback(new Error('Некоректный формат файла'))),
});

export default upload;
