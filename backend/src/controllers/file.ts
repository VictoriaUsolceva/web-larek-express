import { NextFunction, Request, Response } from 'express';

export default async function uploadFile(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const { file } = req;

  if (!file) {
    return next(new Error('Нет файла!'));
  }

  const imagePath = `/${process.env.UPLOAD_PATH}/${file.filename}`;

  return res.send({ originalName: file.originalname, fileName: imagePath });
}
