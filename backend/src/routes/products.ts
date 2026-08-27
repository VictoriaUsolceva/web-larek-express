import { Router } from 'express';
import { productRouteBodyValidator } from '../middlewares/validators';
import { createProduct, getProducts } from '../controllers/products';

const router = Router();

router.get('/', getProducts);
router.post('/', productRouteBodyValidator, createProduct);

export default router;
