import { NextFunction, Request, Response } from 'express';
import { Error as MongooseError } from 'mongoose';
import fs from 'fs/promises';
import path from 'path';
import Product, { IProduct } from '../models/product';
import ConflictError from '../errors/conflict-error';
import BadRequestError from '../errors/bad-request-error';

export const getProducts = (_req: Request, res: Response, next: NextFunction) => Product.find({})
  .then((products: IProduct[]) => res.status(200).send({ items: products, total: products.length }))
  .catch((error) => next(error));

export const createProduct = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const {
    price, category, title, image, description,
  }: IProduct = req.body;
  try {
    await fs.rename(
      path.join(__dirname, '../temp', image.fileName.replace('images', '')),
      path.join(__dirname, '../public', image.fileName),
    );
  } catch (error) {
    return next(error);
  }

  return Product.create({
    price,
    category,
    title,
    image,
    description,
  })
    .then((product) => res.status(201).json(product))
    .catch((error) => {
      if (error instanceof Error && error.message.includes('E11000')) {
        return next(new ConflictError(error.message));
      }

      if (error instanceof MongooseError.ValidationError) {
        return next(new BadRequestError(error.message));
      }

      return next(error);
    });
};
