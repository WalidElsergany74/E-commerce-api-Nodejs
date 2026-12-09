import 'colors';
import crypto from 'crypto';
import dotenv from 'dotenv';
import mongoose, { type ClientSession, type Types } from 'mongoose';
import slugify from 'slugify';
import dbConnection from '../../config/database';
import { BrandModel } from '../../modules/brands';
import { CartModel } from '../../modules/cart';
import { CategoryModel } from '../../modules/categories';
import { ColorModel } from '../../modules/colors';
import { CouponModel } from '../../modules/coupons';
import { ProductModel } from '../../modules/products';
import { ReviewModel } from '../../modules/reviews';
import { SizeModel } from '../../modules/sizes';
import { SubCategoryModel } from '../../modules/subcategories';
import {
  BRANDS,
  CATEGORIES,
  COLORS,
  COUPONS,
  PRODUCTS,
  SIZES,
  SUBCATEGORIES
} from './clothingData';

dotenv.config({ path: '.env' });

const makeSlug = (value: string): string =>
  slugify(value, { lower: true, strict: true });

interface UsersSnapshot {
  count: number;
  ids: string[];
  sha256: string;
}

const snapshotUsersCollection = async (): Promise<UsersSnapshot> => {
  const db = mongoose.connection.db;
  if (!db) {
    throw new Error('MongoDB connection is not initialized');
  }
  const users = await db
    .collection('users')
    .find({})
    .sort({ _id: 1 })
    .toArray();

  const serialized = JSON.stringify(users);
  const sha256 = crypto.createHash('sha256').update(serialized).digest('hex');

  return {
    count: users.length,
    ids: users.map((u) => String(u._id)),
    sha256
  };
};

// Fail fast before opening any DB mutation if static dataset has broken refs or duplicates
const validateSeedDataset = (): void => {
  const categorySet = new Set(CATEGORIES.map((c) => c.name));
  const subCatToCat = new Map<string, string>();
  const brandSet = new Set(BRANDS.map((b) => b.name));
  const sizeSet = new Set(SIZES);
  const colorSet = new Set(COLORS.map((c) => c.name));
  const hexSet = new Set<string>();
  const productSlugSet = new Set<string>();

  if (categorySet.size !== CATEGORIES.length) {
    throw new Error('Duplicate category name in seed dataset');
  }

  for (const sub of SUBCATEGORIES) {
    if (!categorySet.has(sub.category)) {
      throw new Error(
        `Subcategory "${sub.name}" references unknown category "${sub.category}"`
      );
    }
    if (subCatToCat.has(sub.name)) {
      throw new Error(`Duplicate subcategory name "${sub.name}"`);
    }
    if (sub.name.length > 32) {
      throw new Error(`Subcategory "${sub.name}" exceeds maxlength 32`);
    }
    subCatToCat.set(sub.name, sub.category);
  }

  for (const col of COLORS) {
    const hex = col.hexCode.toUpperCase();
    if (hexSet.has(hex)) {
      throw new Error(`Duplicate color hexCode "${hex}"`);
    }
    hexSet.add(hex);
  }

  for (const p of PRODUCTS) {
    const slug = makeSlug(p.title);
    if (productSlugSet.has(slug)) {
      throw new Error(`Duplicate product slug "${slug}"`);
    }
    productSlugSet.add(slug);

    if (!categorySet.has(p.category)) {
      throw new Error(
        `Product "${p.title}" has unknown category "${p.category}"`
      );
    }
    if (!brandSet.has(p.brand)) {
      throw new Error(`Product "${p.title}" has unknown brand "${p.brand}"`);
    }
    if (p.sizes.length === 0) {
      throw new Error(`Product "${p.title}" must have at least one size`);
    }
    for (const s of p.sizes) {
      if (!sizeSet.has(s)) {
        throw new Error(`Product "${p.title}" has unknown size "${s}"`);
      }
    }
    for (const c of p.colors) {
      if (!colorSet.has(c)) {
        throw new Error(`Product "${p.title}" has unknown color "${c}"`);
      }
    }
    for (const sub of p.subcategories) {
      const parent = subCatToCat.get(sub);
      if (!parent) {
        throw new Error(
          `Product "${p.title}" has unknown subcategory "${sub}"`
        );
      }
      if (parent !== p.category) {
        throw new Error(
          `Product "${p.title}" subcategory "${sub}" belongs to "${parent}", not "${p.category}"`
        );
      }
    }
    if (p.priceAfterDiscount !== undefined && p.priceAfterDiscount >= p.price) {
      throw new Error(
        `Product "${p.title}" discount price (${p.priceAfterDiscount}) must be < price (${p.price})`
      );
    }
  }
};

// Safely clear all non-user collections in dependency order (NEVER touches `users`)
const clearNonUserCollections = async (
  session: ClientSession
): Promise<Record<string, number>> => {
  const deleted: Record<string, number> = {};

  // Child / dependent collections first
  deleted.reviews = (
    await ReviewModel.deleteMany({}, { session })
  ).deletedCount;
  deleted.carts = (await CartModel.deleteMany({}, { session })).deletedCount;
  deleted.coupons = (
    await CouponModel.deleteMany({}, { session })
  ).deletedCount;
  deleted.products = (
    await ProductModel.deleteMany({}, { session })
  ).deletedCount;
  deleted.subcategories = (
    await SubCategoryModel.deleteMany({}, { session })
  ).deletedCount;

  // Independent parent lookup collections
  deleted.categories = (
    await CategoryModel.deleteMany({}, { session })
  ).deletedCount;
  deleted.brands = (await BrandModel.deleteMany({}, { session })).deletedCount;
  deleted.sizes = (await SizeModel.deleteMany({}, { session })).deletedCount;
  deleted.colors = (await ColorModel.deleteMany({}, { session })).deletedCount;

  return deleted;
};

// Idempotent seeding inside a transaction (works both after reset AND on repeated runs)
const seedCatalog = async (
  session: ClientSession
): Promise<Record<string, number>> => {
  const categoryIds = new Map<string, Types.ObjectId>();
  const subCategoryIds = new Map<string, Types.ObjectId>();
  const brandIds = new Map<string, Types.ObjectId>();
  const sizeIds = new Map<string, Types.ObjectId>();
  const colorIds = new Map<string, Types.ObjectId>();

  // 1. Categories
  for (const cat of CATEGORIES) {
    const doc = await CategoryModel.findOneAndUpdate(
      { 'name.en': cat.name },
      {
        $setOnInsert: {
          name: { en: cat.name, ar: cat.name },
          slug: makeSlug(cat.name),
          image: cat.image
        }
      },
      { upsert: true, returnDocument: 'after', session, runValidators: true }
    );
    categoryIds.set(cat.name, doc._id);
  }

  // 2. Subcategories
  for (const sub of SUBCATEGORIES) {
    const parentId = categoryIds.get(sub.category);
    if (!parentId) throw new Error(`Missing category id for "${sub.category}"`);

    const doc = await SubCategoryModel.findOneAndUpdate(
      { 'name.en': sub.name },
      {
        $setOnInsert: {
          name: { en: sub.name, ar: sub.name },
          slug: makeSlug(sub.name),
          category: parentId
        }
      },
      { upsert: true, returnDocument: 'after', session, runValidators: true }
    );
    subCategoryIds.set(sub.name, doc._id);
  }

  // 3. Brands
  for (const brand of BRANDS) {
    const doc = await BrandModel.findOneAndUpdate(
      { 'name.en': brand.name },
      {
        $setOnInsert: {
          name: { en: brand.name, ar: brand.name },
          slug: makeSlug(brand.name),
          image: brand.image
        }
      },
      { upsert: true, returnDocument: 'after', session, runValidators: true }
    );
    brandIds.set(brand.name, doc._id);
  }

  // 4. Sizes
  for (const sizeName of SIZES) {
    const doc = await SizeModel.findOneAndUpdate(
      { name: sizeName },
      {
        $setOnInsert: {
          name: sizeName,
          slug: makeSlug(sizeName)
        }
      },
      { upsert: true, returnDocument: 'after', session, runValidators: true }
    );
    sizeIds.set(sizeName, doc._id);
  }

  // 5. Colors
  for (const color of COLORS) {
    const doc = await ColorModel.findOneAndUpdate(
      { 'name.en': color.name },
      {
        $setOnInsert: {
          name: { en: color.name, ar: color.name },
          slug: makeSlug(color.name),
          hexCode: color.hexCode.toUpperCase()
        }
      },
      { upsert: true, returnDocument: 'after', session, runValidators: true }
    );
    colorIds.set(color.name, doc._id);
  }

  // 6. Products (idempotent by unique slug)
  for (const p of PRODUCTS) {
    const slug = makeSlug(p.title);
    const catId = categoryIds.get(p.category);
    const brandId = brandIds.get(p.brand);
    if (!catId || !brandId) {
      throw new Error(`Missing category/brand id for product "${p.title}"`);
    }

    const subIds = p.subcategories.map((name) => {
      const id = subCategoryIds.get(name);
      if (!id) throw new Error(`Missing subcategory id for "${name}"`);
      return id;
    });
    const colorObjectIds = p.colors.map((name) => {
      const id = colorIds.get(name);
      if (!id) throw new Error(`Missing color id for "${name}"`);
      return id;
    });
    const sizeObjectIds = p.sizes.map((name) => {
      const id = sizeIds.get(name);
      if (!id) throw new Error(`Missing size id for "${name}"`);
      return id;
    });

    await ProductModel.findOneAndUpdate(
      { slug },
      {
        $setOnInsert: {
          title: { en: p.title, ar: p.title },
          slug,
          description: { en: p.description, ar: p.description },
          price: p.price,
          ...(p.priceAfterDiscount !== undefined && {
            priceAfterDiscount: p.priceAfterDiscount
          }),
          stock: p.stock,
          sold: p.sold,
          ratingsAvg: 0,
          ratingCount: 0,
          category: catId,
          subcategory: subIds,
          brand: brandId,
          colors: colorObjectIds,
          sizes: sizeObjectIds,
          imageCover: p.imageCover,
          images: p.images
        }
      },
      { upsert: true, returnDocument: 'after', session, runValidators: true }
    );
  }

  // 7. Coupons
  for (const coupon of COUPONS) {
    const code = coupon.name.trim().toUpperCase();
    await CouponModel.findOneAndUpdate(
      { name: code },
      {
        $setOnInsert: {
          name: code,
          discount: coupon.discount,
          expire: new Date(coupon.expire)
        }
      },
      { upsert: true, returnDocument: 'after', session, runValidators: true }
    );
  }

  return {
    categories: await CategoryModel.countDocuments({}, { session }),
    subcategories: await SubCategoryModel.countDocuments({}, { session }),
    brands: await BrandModel.countDocuments({}, { session }),
    sizes: await SizeModel.countDocuments({}, { session }),
    colors: await ColorModel.countDocuments({}, { session }),
    products: await ProductModel.countDocuments({}, { session }),
    coupons: await CouponModel.countDocuments({}, { session })
  };
};

const run = async (): Promise<void> => {
  const shouldReset = process.argv.includes('--reset');

  validateSeedDataset();
  await dbConnection();

  const usersBefore = await snapshotUsersCollection();
  console.log(
    `Users snapshot BEFORE: count=${usersBefore.count}, sha256=${usersBefore.sha256}`
      .cyan
  );

  // Ensure every non-user collection already exists before starting a multi-doc transaction
  await Promise.all([
    CategoryModel.createCollection(),
    SubCategoryModel.createCollection(),
    BrandModel.createCollection(),
    SizeModel.createCollection(),
    ColorModel.createCollection(),
    ProductModel.createCollection(),
    CouponModel.createCollection(),
    ReviewModel.createCollection(),
    CartModel.createCollection()
  ]);

  const session = await mongoose.startSession();
  let deletedCounts: Record<string, number> | null = null;
  let finalCounts: Record<string, number> = {};

  try {
    await session.withTransaction(async () => {
      if (shouldReset) {
        deletedCounts = await clearNonUserCollections(session);
      }
      finalCounts = await seedCatalog(session);
    });

    const usersAfter = await snapshotUsersCollection();
    if (
      usersBefore.count !== usersAfter.count ||
      usersBefore.sha256 !== usersAfter.sha256
    ) {
      throw new Error(
        'CRITICAL SAFETY CHECK FAILED: Users collection changed during seeding!'
      );
    }

    if (deletedCounts) {
      console.log(
        'Cleared collections (Users untouched):'.yellow,
        deletedCounts
      );
    }
    console.log('Seeded collection totals:'.green, finalCounts);
    console.log(
      `Users verified IDENTICAL: count=${usersAfter.count}, sha256=${usersAfter.sha256}`
        .green.inverse
    );
  } catch (error) {
    console.error('Seed failed (transaction aborted):'.red, error);
    process.exitCode = 1;
  } finally {
    await session.endSession();
    await mongoose.disconnect();
  }
};

void run();
