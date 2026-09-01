import { Response } from 'express';
import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';
import ms from 'ms';
import User, { IUser } from '../models/user';
import UnauthorizedError from '../errors/unauthorized-error';

export async function generateRefreshToken(_id: unknown) {
  const refreshToken = jwt.sign({ _id }, 'super-strong-secret', {
    expiresIn: (process.env.AUTH_REFRESH_TOKEN_EXPIRY
      ?? '7d') as ms.StringValue,
  });
  return User.updateOne(
    { _id },
    { $push: { tokens: { token: refreshToken } } },
  ).then(() => refreshToken);
}

export function generateAccessToken(_id: unknown) {
  const accessToken = jwt.sign({ _id }, 'super-strong-secret', {
    expiresIn: (process.env.AUTH_ACCESS_TOKEN_EXPIRY
      ?? '10m') as ms.StringValue,
  });

  return accessToken;
}

export async function setupAuthSession(
  user: IUser & { _id?: Types.ObjectId | unknown },
  res: Response,
) {
  const { name, email, _id: id } = user;
  const accessToken = generateAccessToken(id);
  const refreshToken = await generateRefreshToken(id);
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });

  return {
    success: true,
    user: { name, email, id },
    accessToken,
  };
}

export function decodeToken(token: string) {
  const decode = jwt.verify(token, 'super-strong-secret');

  if (typeof decode === 'string') {
    throw new UnauthorizedError('Не валидный токен');
  }

  return decode;
}
