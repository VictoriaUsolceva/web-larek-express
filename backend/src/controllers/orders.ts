import { NextFunction, Request, Response } from 'express';
import { Types, Error as MongooseError } from 'mongoose';
import { faker } from '@faker-js/faker';
import Product from '../models/product';
import BadRequestError from '../errors/bad-request-error';

interface IOrder {
  payment: 'card' | 'online';
  email: string;
  phone: string;
  address: string;
  total: number;
  items: string[];
}

export default function createOrder(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const { total, items }: IOrder = req.body;

  const itemsIds = items.map((id) => new Types.ObjectId(id));
  let totalToCheak = 0;
  let errorMessage = '';
  let missingIds: string[] = [];
  const unpricedProducts: string[] = [];

  return Product.find({ _id: { $in: [...itemsIds] } })
    .select({ price: 1 })
    .then((products) => {
      if (products.length < items.length) {
        const idsProduct = new Set(products.map((el) => el._id.toString()));
        missingIds = items.filter((id) => !idsProduct.has(id));
      } else {
        products.forEach((item) => {
          if (!item.price) {
            unpricedProducts.push(item._id.toString());
          }
          totalToCheak += item.price;
        });
      }

      if (totalToCheak !== total) {
        errorMessage = 'Неверная сумма заказа';
      }

      if (missingIds.length > 0) {
        errorMessage = `Товар с id ${missingIds.join()} не найден`;
      }

      if (unpricedProducts.length > 0) {
        errorMessage = `Товар с id ${unpricedProducts.join()} не продается`;
      }

      if (errorMessage) {
        return next(new BadRequestError(errorMessage));
      }

      return res.send({ id: faker.string.uuid(), total });
    })
    .catch((error) => {
      if (error instanceof MongooseError.ValidationError) {
        return next(new BadRequestError(error.message));
      }

      return next(error);
    });
}
