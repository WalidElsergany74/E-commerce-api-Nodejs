import fs from 'fs';
import path from 'path';
import 'colors';
import dotenv from 'dotenv';
import { ProductModel } from '../../modules/products';
import dbConnection from '../../config/database';

dotenv.config({ path: '.env' });

// Connect to DB
dbConnection();

// Read dummy products data (wrap plain strings as { en, ar })
const rawProducts = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'products.json'), 'utf-8')
) as Record<string, any>[];

const products = rawProducts.map((p) => ({
  ...p,
  title: typeof p.title === 'string' ? { en: p.title, ar: p.title } : p.title,
  description:
    typeof p.description === 'string'
      ? { en: p.description, ar: p.description }
      : p.description
}));

// Insert data into DB
const insertData = async (): Promise<void> => {
  try {
    await ProductModel.create(products);
    console.log('Data Inserted'.green.inverse);
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

// Delete data from DB
const destroyData = async (): Promise<void> => {
  try {
    await ProductModel.deleteMany();
    console.log('Data Destroyed'.red.inverse);
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

if (process.argv[2] === '-i') {
  insertData();
} else if (process.argv[2] === '-d') {
  destroyData();
}
