import { celebrate, Joi, Segments } from 'celebrate';
import validator from 'validator';

const orderSchema = Joi.object({
  items: Joi.array().min(1).unique().required(),
  total: Joi.number().required(),
  payment: Joi.string().valid('card', 'online'),
  email: Joi.string().email().required(),
  phone: Joi.string()
    .custom((v) => validator.isMobilePhone(v, 'ru-RU'))
    .required(),
  address: Joi.string().required(),
});

export const orderRouteValidator = celebrate({
  [Segments.BODY]: orderSchema,
});

const productBodyScrema = Joi.object({
  title: Joi.string().min(2).max(30).required(),
  image: Joi.object({
    fileName: Joi.string(),
    originalName: Joi.string(),
  }).required(),
  category: Joi.string().required(),
  description: Joi.string(),
  price: Joi.number().positive().allow(null).default(null),
});

export const productBodyRouteValidator = celebrate({
  [Segments.BODY]: productBodyScrema,
});

const productUpdateBodyScrema = Joi.object({
  title: Joi.string().min(2).max(30),
  image: Joi.object({
    fileName: Joi.string(),
    originalName: Joi.string(),
  }),
  category: Joi.string(),
  description: Joi.string(),
  price: Joi.number().positive().allow(null).default(null),
});

export const productUpdateBodyRouteValidator = celebrate({
  [Segments.BODY]: productUpdateBodyScrema,
});

const userBodyScrema = Joi.object({
  name: Joi.string().min(2).max(30).default('Ё-мое'),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  tokens: Joi.object({ token: Joi.string() }),
});

export const userRouteBodyValidator = celebrate({
  [Segments.BODY]: userBodyScrema,
});

const idParamScrema = Joi.object({
  id: Joi.string().hex().length(24).required(),
});

export const idParamRouteValidator = celebrate({
  [Segments.PARAMS]: idParamScrema,
});
