import { celebrate, Joi, Segments } from 'celebrate';

const orderSchema = Joi.object({
  items: Joi.array().min(1).unique().required(),
  total: Joi.number().required(),
  payment: Joi.string().valid('card', 'online'),
  email: Joi.string().email().required(),
  phone: Joi.string()
    .pattern(/^(\+7|8) \(\d{3}\) \d{3} \d{2} \d{2}$/)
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
  price: Joi.number(),
});

export const productRouteBodyValidator = celebrate({
  [Segments.BODY]: productBodyScrema,
});
