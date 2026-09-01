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

const router = Router();

router.get('/', getProducts);
router.post('/', productBodyRouteValidator, createProduct);
router.patch(
  '/:id',
  idParamRouteValidator,
  productUpdateBodyRouteValidator,
  updateProduct,
);
router.delete(
  '/:id',
  idParamRouteValidator,
  deleteProduct,
);

export default router;
