import 'dotenv/config';
import mongoose from 'mongoose';
import dbConnection from '../../config/database';
import { BrandModel } from '../../modules/brands';
import { CategoryModel } from '../../modules/categories';
import { ColorModel } from '../../modules/colors';
import { ProductModel } from '../../modules/products';
import { SubCategoryModel } from '../../modules/subcategories';

const dropLegacyIndex = async (
  collectionName: string,
  indexName: string
): Promise<void> => {
  const db = mongoose.connection.db;
  if (!db) return;
  const col = db.collection(collectionName);
  const exists = await col.indexExists(indexName).catch(() => false);
  if (exists) {
    await col.dropIndex(indexName);
    console.log(`Dropped legacy index ${collectionName}.${indexName}`);
  }
};

const migrateNameField = async (collectionName: string): Promise<number> => {
  const db = mongoose.connection.db;
  if (!db) return 0;
  const col = db.collection(collectionName);
  const docs = await col.find({ name: { $type: 'string' } }).toArray();

  for (const doc of docs) {
    await col.updateOne(
      { _id: doc._id },
      { $set: { name: { en: doc.name, ar: doc.name } } }
    );
  }
  return docs.length;
};

const migrateProducts = async (): Promise<number> => {
  const db = mongoose.connection.db;
  if (!db) return 0;
  const col = db.collection('products');
  const docs = await col
    .find({
      $or: [
        { title: { $type: 'string' } },
        { description: { $type: 'string' } }
      ]
    })
    .toArray();

  for (const doc of docs) {
    const update: Record<string, any> = {};
    if (typeof doc.title === 'string') {
      update.title = { en: doc.title, ar: doc.title };
    }
    if (typeof doc.description === 'string') {
      update.description = { en: doc.description, ar: doc.description };
    }
    await col.updateOne({ _id: doc._id }, { $set: update });
  }
  return docs.length;
};

const run = async (): Promise<void> => {
  await dbConnection();

  const namedModels = [CategoryModel, SubCategoryModel, BrandModel, ColorModel];

  for (const model of namedModels) {
    const colName = model.collection.collectionName;
    await dropLegacyIndex(colName, 'name_1');
    const count = await migrateNameField(colName);
    await model.syncIndexes();
    console.log(`${colName}: migrated ${count} document(s)`);
  }

  const productsCount = await migrateProducts();
  await ProductModel.syncIndexes();
  console.log(`products: migrated ${productsCount} document(s)`);

  await mongoose.disconnect();
  console.log('Migration completed successfully.');
};

run().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
