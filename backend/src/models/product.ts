import fs from 'fs';
import mongoose from 'mongoose';
import path from 'path';
import logger from '../logger';

interface IImage {
  fileName: string;
  originalName: string;
}

export interface IProduct {
  title: string;
  image: IImage;
  category: string;
  description: string;
  price: number;
}

const imageSchema = new mongoose.Schema<IImage>({
  fileName: String,
  originalName: String,
});

const productSchema = new mongoose.Schema<IProduct>({
  title: {
    type: String,
    minlength: 2,
    maxlength: 30,
    required: true,
    unique: true,
  },
  image: {
    type: imageSchema,
    required: true,
    _id: false,
  },
  category: {
    type: String,
    required: true,
  },
  description: {
    type: String,
  },
  price: {
    type: Number,
    default: null,
  },
});

productSchema.post('findOneAndDelete', async (res) => {
  const { image } = res;
  if (image.fileName) {
    const filePath = path.join(__dirname, '../public', image.fileName);

    if (fs.existsSync(filePath)) {
      try {
        await fs.promises.unlink(filePath);
      } catch (err) {
        logger.error(`Не удалось удалить файл ${filePath}:`, err);
      }
    }
  }
});

export default mongoose.model<IProduct>('product', productSchema);
