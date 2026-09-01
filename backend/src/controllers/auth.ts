import { NextFunction, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { Error as MongooseError, Types } from 'mongoose';
import User from '../models/user';
import ConflictError from '../errors/conflict-error';
import BadRequestError from '../errors/bad-request-error';
import NotFoundError from '../errors/not-found-error';
import UnauthorizedError from '../errors/unauthorized-error';
import {
  decodeToken,
  generateAccessToken,
  setupAuthSession,
} from '../services/auth';

export interface SessionRequest extends Request {
  user?: { _id: Types.ObjectId };
}

export const login = (req: Request, res: Response, next: NextFunction) => {
  const { password, email } = req.body;
  return User.findUserByCredentials(email, password)
    .then(async (user) => {
      const response = await setupAuthSession(user, res);
      return res.send(response);
    })
    .catch((error) => next(error));
};

export const register = (req: Request, res: Response, next: NextFunction) => {
  const { name, password, email } = req.body;
  return bcrypt
    .hash(password, 10)
    .then(async (hash) => User.create({ password: hash, email, name })
      .then(async (user) => {
        const response = await setupAuthSession(user, res);
        return res.send(response);
      })
      .catch((error) => {
        if (error instanceof Error && error.message.includes('E11000')) {
          return next(
            new ConflictError('Пользователь с таким email уже существует'),
          );
        }

        if (error instanceof MongooseError.ValidationError) {
          return next(new BadRequestError(error.message));
        }

        return next(error);
      }))
    .catch((error) => next(error));
};

export const refreshAccessToken = (
  req: SessionRequest,
  res: Response,
  next: NextFunction,
) => {
  const { refreshToken } = req.cookies;
  try {
    if (!refreshToken) {
      return next(new UnauthorizedError('Не валидный токен'));
    }
    const decodeRefreshToken = decodeToken(refreshToken);
    return User.findById(decodeRefreshToken._id).then((user) => {
      if (!user) {
        return next(new UnauthorizedError('Не валидный токен'));
      }
      const accessToken = generateAccessToken(user._id);
      const { name, email, _id: id } = user;
      return res.send({ success: true, user: { name, email, id }, accessToken });
    });
  } catch (error) {
    return next(error);
  }
};

export const logout = (req: Request, res: Response, next: NextFunction) => {
  const { refreshToken } = req.cookies;
  try {
    const decodeRefreshToken = decodeToken(refreshToken);

    return User.updateOne(
      { _id: decodeRefreshToken._id },
      { $pull: { tokens: { token: refreshToken } } },
    ).then(() => {
      res.clearCookie('refreshToken');
      return res.send({ success: true });
    });
  } catch (error) {
    return next(error);
  }
};

export const getCurrentUser = (
  req: SessionRequest,
  res: Response,
  next: NextFunction,
) => {
  if (!req.user) {
    return next(
      new NotFoundError('Пользователь по заданному id отсутствует в базе'),
    );
  }

  return User.findById(req.user._id).then((user) => {
    if (!user) {
      return next(
        new NotFoundError('Пользователь по заданному id отсутствует в базе'),
      );
    }
    const { email, name, _id: id } = user;
    return res.status(200).send({ user: { email, name, id }, success: true });
  });
};
