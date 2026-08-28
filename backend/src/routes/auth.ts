import { Router } from 'express';
import {
  refreshAccessToken,
  getCurrentUser,
  login,
  logout,
  register,
} from '../controllers/auth';
import auth from '../middlewares/auth';
import { userRouteBodyValidator } from '../middlewares/validators';

const router = Router();

router.post('/login', userRouteBodyValidator, login);
router.post('/register', userRouteBodyValidator, register);
router.get('/token', refreshAccessToken);
router.get('/logout', logout);
router.get('/user', auth, getCurrentUser);

export default router;
