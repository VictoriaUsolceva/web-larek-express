import express from "express";
import cors from "cors";

const app = express();
const { PORT = 3000 } = process.env;

app.use(cors());

app.listen(PORT, () => console.log(`Server run on port ${PORT}`));
