import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import path from 'path';
import { errors } from 'celebrate';
import cookieParser from 'cookie-parser';
import productsRouter from './routes/products';
import ordersRouter from './routes/orders';
import authRouter from './routes/auth';
import fileRouter from './routes/file';
import errorMiddleware from './middlewares/errorMiddleware';
import { errorLogger, requestLogger } from './middlewares/logger';
import logger from './logger';

process.loadEnvFile();

const app = express();
const { PORT = 3000 } = process.env;

app.use(
  cors({
    origin: process.env.ORIGIN_ALLOW,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
mongoose.connect(`${process.env.DB_ADDRESS}`);

app.use(requestLogger);

app.use('/product', productsRouter);
app.use('/order', ordersRouter);
app.use('/auth', authRouter);
app.use('/', fileRouter);

app.use(errorLogger);

app.use(errors());
app.use(errorMiddleware);

app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => logger.info(`Server run on port ${PORT}`));
