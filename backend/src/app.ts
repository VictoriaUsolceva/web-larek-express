import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';

process.loadEnvFile();

const app = express();
const { PORT = 3000 } = process.env;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
mongoose.connect(`${process.env.DB_ADDRESS}`);

app.listen(PORT, () => console.log(`Server run on port ${PORT}`));
