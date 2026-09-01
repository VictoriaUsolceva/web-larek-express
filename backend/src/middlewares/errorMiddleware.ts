import { NextFunction, Request, Response } from 'express';
import NotFoundError from '../errors/not-found-error';
import BadRequestError from '../errors/bad-request-error';
import ConflictError from '../errors/conflict-error';
import UnauthorizedError from '../errors/unauthorized-error';

export default function errorMiddleware(
  error: any,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  if (
    error instanceof BadRequestError
    || error instanceof ConflictError
    || error instanceof NotFoundError
    || error instanceof UnauthorizedError
  ) {
    return res.status(error.statusCode).send({ message: error.message });
  }

  return res.status(500).send({ message: 'Произошла ошибка' });
}
