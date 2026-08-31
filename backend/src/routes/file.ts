import { Router } from 'express';
import uploadFile from '../controllers/file';
import fileMiddleware from '../middlewares/file';

const router = Router();

router.post('/upload', fileMiddleware.single('file'), uploadFile);

export default router;
