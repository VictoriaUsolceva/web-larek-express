import { Router } from 'express';
import { productBodyRouteValidator } from '../middlewares/validators';
import { createProduct, getProducts } from '../controllers/products';

const router = Router();

router.get('/', getProducts);
router.post('/', productBodyRouteValidator, createProduct);

export default router;
