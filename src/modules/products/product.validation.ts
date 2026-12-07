import { z } from 'zod';
import mongoose from 'mongoose';
import { CategoryModel } from '../categories';
import { SubCategoryModel } from '../subcategories';
import { ColorModel } from '../colors';
import { SizeModel } from '../sizes';
import ProductModel from './product.model';
import {
  idParamSchema,
  mongoIdSchema
} from '../../shared/validations/common.schema';

// Convert FormData string numbers ("100" -> 100) without turning "" into 0
const numericField = <T extends z.ZodType>(schema: T) =>
  z.preprocess((val) => {
    if (val === undefined || val === null) return undefined;
    if (typeof val === 'string') {
      const trimmed = val.trim();
      return trimmed === '' ? undefined : Number(trimmed);
    }
    return val;
  }, schema);

// Normalize FormData single string ("id") or JSON array ('["id"]') into string[]
const stringArrayField = <T extends z.ZodType>(schema: T) =>
  z.preprocess((val) => {
    if (val === undefined || val === null) return undefined;
    if (Array.isArray(val)) return val;
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if (trimmed === '') return undefined;
      if (trimmed.startsWith('[')) {
        try {
          const parsed: unknown = JSON.parse(trimmed);
          if (Array.isArray(parsed)) return parsed;
        } catch {
          return [trimmed];
        }
      }
      return [trimmed];
    }
    return val;
  }, schema);

// القواعد الأساسية لحقول المنتج
const productFields = z.object({
  title: z
    .string()
    .trim()
    .min(2, 'Product name is too short (min 2 characters)')
    .max(100, 'Product name is too long (max 100 characters)'),
  description: z
    .string()
    .trim()
    .min(10, 'Product description is too short (min 10 characters)')
    .max(800, 'Product description is too long (max 800 characters)'),
  stock: numericField(
    z.number().int('Product stock must be an integer').min(0)
  ),
  price: numericField(
    z
      .number()
      .min(0, 'Product price must be non-negative')
      .max(200000, 'Product price must be at most 200000')
  ),
  priceAfterDiscount: numericField(
    z
      .number()
      .min(0, 'Product price after discount must be non-negative')
      .optional()
  ),
  sold: numericField(z.number().int().min(0).optional()),
  imageCover: z.string().trim().min(1, 'Product imageCover is required'),
  ratingsAvg: numericField(z.number().min(0).max(5).optional()),
  ratingCount: numericField(z.number().int().min(0).optional()),
  images: z.array(z.string().trim().min(1)).optional(),
  colors: stringArrayField(z.array(mongoIdSchema('color')).optional()),
  sizes: stringArrayField(
    z.array(mongoIdSchema('size')).min(1, 'Product must have at least one size')
  ),
  brand: z.preprocess(
    (val) => (typeof val === 'string' && val.trim() === '' ? undefined : val),
    mongoIdSchema('brand').optional()
  ),
  category: mongoIdSchema('category'),
  subcategory: stringArrayField(
    z.array(mongoIdSchema('subcategory')).optional()
  )
});

// فحص العلاقات مع الداتابيز (مشترك بين الإنشاء والتعديل)
const checkProductDBRules = async (
  body: Record<string, any>,
  ctx: z.RefinementCtx,
  productId?: string
) => {
  // 1) السعر بعد الخصم لازم يكون أقل من السعر الأصلي
  if (body.priceAfterDiscount !== undefined) {
    let { price } = body;

    if (
      price === undefined &&
      productId &&
      mongoose.Types.ObjectId.isValid(productId)
    ) {
      const oldProduct = await ProductModel.findById(productId).select('price');
      if (oldProduct) price = oldProduct.price;
    }

    if (price === undefined || body.priceAfterDiscount >= price) {
      ctx.addIssue({
        code: 'custom',
        path: ['body', 'priceAfterDiscount'],
        message: 'Price after discount must be less than price'
      });
    }
  }

  // 2) التأكد إن الـ category موجود في الداتابيز
  if (body.category) {
    const exists = await CategoryModel.exists({ _id: body.category });
    if (!exists) {
      ctx.addIssue({
        code: 'custom',
        path: ['body', 'category'],
        message: `Category not found: ${body.category}`
      });
    }
  }

  // 3) التأكد إن الـ subcategory مفيهاش تكرار وتابعة لنفس الـ category
  if (body.subcategory && body.subcategory.length > 0) {
    const hasDuplicates =
      new Set(body.subcategory).size !== body.subcategory.length;

    if (hasDuplicates) {
      ctx.addIssue({
        code: 'custom',
        path: ['body', 'subcategory'],
        message: 'Duplicate subcategory IDs are not allowed'
      });
    } else {
      let categoryId = body.category;

      if (
        !categoryId &&
        productId &&
        mongoose.Types.ObjectId.isValid(productId)
      ) {
        const oldProduct =
          await ProductModel.findById(productId).select('category');
        if (oldProduct) categoryId = String(oldProduct.category);
      }

      const foundSubs = await SubCategoryModel.find({
        _id: { $in: body.subcategory },
        category: categoryId
      }).select('_id');

      if (foundSubs.length !== body.subcategory.length) {
        ctx.addIssue({
          code: 'custom',
          path: ['body', 'subcategory'],
          message:
            'One or more subcategories are invalid or do not belong to this category'
        });
      }
    }
  }

  // 4) التأكد إن الـ colors مفيهاش تكرار وكلها موجودة في جدول Color
  if (body.colors && body.colors.length > 0) {
    const hasDuplicates = new Set(body.colors).size !== body.colors.length;

    if (hasDuplicates) {
      ctx.addIssue({
        code: 'custom',
        path: ['body', 'colors'],
        message: 'Duplicate color IDs are not allowed'
      });
    } else {
      const foundColors = await ColorModel.find({
        _id: { $in: body.colors }
      }).select('_id');

      if (foundColors.length !== body.colors.length) {
        ctx.addIssue({
          code: 'custom',
          path: ['body', 'colors'],
          message: 'One or more colors are invalid or do not exist'
        });
      }
    }
  }

  // 5) التأكد إن الـ sizes مفيهاش تكرار وكلها موجودة في جدول Size
  if (body.sizes && body.sizes.length > 0) {
    const hasDuplicates = new Set(body.sizes).size !== body.sizes.length;

    if (hasDuplicates) {
      ctx.addIssue({
        code: 'custom',
        path: ['body', 'sizes'],
        message: 'Duplicate size IDs are not allowed'
      });
    } else {
      const foundSizes = await SizeModel.find({
        _id: { $in: body.sizes }
      }).select('_id');

      if (foundSizes.length !== body.sizes.length) {
        ctx.addIssue({
          code: 'custom',
          path: ['body', 'sizes'],
          message: 'One or more sizes are invalid or do not exist'
        });
      }
    }
  }
};

export const getProductSchema = idParamSchema('product');

export const deleteProductSchema = idParamSchema('product');

export const createProductSchema = z
  .object({
    body: productFields
  })
  .superRefine(async ({ body }, ctx) => {
    await checkProductDBRules(body, ctx);
  });

export const updateProductSchema = z
  .object({
    params: z.object({
      id: mongoIdSchema('product')
    }),
    body: productFields
      .partial()
      .refine((data) => Object.keys(data).length > 0, {
        message: 'At least one field must be provided for update'
      })
  })
  .superRefine(async ({ params, body }, ctx) => {
    await checkProductDBRules(body, ctx, params.id);
  });
