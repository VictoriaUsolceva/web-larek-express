import { Router } from 'express';
import {
  idParamRouteValidator,
  productBodyRouteValidator,
  productUpdateBodyRouteValidator,
} from '../middlewares/validators';
import {
  createProduct,
  deleteProduct,
  getProducts,
  updateProduct,
} from '../controllers/products';
import auth from '../middlewares/auth';

const router = Router();

router.get('/', getProducts);
router.post('/', auth, productBodyRouteValidator, createProduct);
router.patch(
  '/:id',
  auth,
  idParamRouteValidator,
  productUpdateBodyRouteValidator,
  updateProduct,
);
router.delete(
  '/:id',
  auth,
  idParamRouteValidator,
  deleteProduct,
);

export default router;
