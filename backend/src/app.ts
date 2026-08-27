import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import path from 'path';
import { errors } from 'celebrate';
import productsRouter from './routes/products';
import ordersRouter from './routes/orders';
import errorMiddleware from './middlewares/errorMiddleware';
import { errorLogger, requestLogger } from './middlewares/logger';

process.loadEnvFile();

const app = express();
const { PORT = 3000 } = process.env;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
mongoose.connect(`${process.env.DB_ADDRESS}`);

app.use(requestLogger);

app.use('/product', productsRouter);
app.use('/order', ordersRouter);

app.use(errorLogger);

app.use(errors());
app.use(errorMiddleware);

app.use(express.static(path.join(__dirname, 'public')));

app.listen(PORT, () => console.log(`Server run on port ${PORT}`));
