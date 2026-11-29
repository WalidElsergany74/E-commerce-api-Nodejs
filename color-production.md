# `color-production`: إزاي Feature الألوان (`Colors`) بتتكتب في الشغل الحقيقي (Production 2026)

ده دليل ومثال عملي كامل لـ Feature الـ **Colors** مكتوب بأسلوب **Production حقيقي (Express 5 + TypeScript + Zod + Production `AppError` + Production `APIFeatures` + Production `handlersFactory` + Security)**، مع مقارنة مباشرة بين اللي عملناه في الكورس واللي بيتعمل في الشركات الحقيقية — **وليه كل قرار اتاخد**.

---

## 1. الفرق السريع: نسخة الكورس vs نسخة الـ Production

| النقطة | نسخة الكورس (اللي بنيناها) | نسخة الـ Production (`color-production`) | ليه اتغيرت؟ |
| :--- | :--- | :--- | :--- |
| **اللغة** | JavaScript | **TypeScript** | تمنع نص الأخطاء قبل ما السيرفر يشتغل وتدي Autocomplete كامل |
| **هيكلة الملفات** | Layer-based (`models/`, `controllers/`) | **Feature-based (`features/colors/`)** | نفس عقلية Next.js / React — كل حاجة تخص الـ Feature في مجلد واحد |
| **الـ Validation** | `express-validator` | **Zod** | كود أنضف + Types تلقائية (`z.infer`) + يمسح الحقول الزيادة تلقائياً (يمنع Mass Assignment) |
| **أخطاء `async`** | `express-async-handler` | **Express 5 Native** | Express 5 بيمسك أخطاء `async/await` تلقائياً بدون مكتبة خارجية |
| **`AppError`** | `message` و `statusCode` بس | **+ `code` (مثل `COLOR_IN_USE`) + `captureStackTrace`** | يخلي الـ Frontend يترجم الخطأ بسهولة (عربي/إنجليزي) بناءً على الكود مش النص! |
| **`APIFeatures`** | فلترة مفتوحة على أي حقل في `req.query` | **Whitelisted `APIFeatures<T>` + `Promise.all` + `.lean()`** | يمنع **NoSQL Injection** + يمنع `limit=999999` + أسرع 3–5 مرات |
| **`handlersFactory`** | CRUD عام بدون Hooks وبيقرأ `req.body` الخام | **Type-Safe Factory + `beforeCreate/Update/Delete` Hooks** | بيقرأ من `res.locals.validated` النظيفة + يسمح بحقن Business Logic (مثل `slug` و `409 Conflict`) |
| **التعديل الجزئي** | `PUT` | **`PATCH`** | معيار REST الصحيح للتعديل الجزئي |
| **الأمان (Security)** | `CORS: *` بدون Auth أو Rate Limit | **`helmet` + CORS بدومين محدد + `rateLimit` + Auth/RBAC** | حماية ضد الهجمات وتقييد التعديل للـ Admin فقط |

---

## 2. هيكل المجلدات في الـ Production (Feature-Based + Shared Core)

```text
src/
├── utils/
│   ├── app-error.ts              # Production AppError (statusCode + error code)
│   ├── api-features.ts           # Production Whitelisted APIFeatures (Generic + lean + Promise.all)
│   └── handlers-factory.ts       # Production Type-Safe CRUD Factory مع Lifecycle Hooks
│
├── middlewares/
│   ├── validate.middleware.ts    # Reusable Zod middleware لكل المشروع (strips unknown fields!)
│   ├── auth.middleware.ts        # JWT Authentication + Role Authorization (RBAC)
│   └── error.middleware.ts       # Global Error Handler (Zod + Mongo + AppError)
│
├── features/
│   └── colors/
│       ├── color.model.ts        # Mongoose Schema + TS Interface + DB Indexes
│       ├── color.schema.ts       # Zod Schemas (Create, Update, Params, Query) + DTO Types
│       ├── color.controller.ts   # يستخدم Production handlersFactory + Hooks (Slug & Safe Delete)
│       └── color.routes.ts       # Express Router + Auth Guards + Zod Validate Middleware
│
└── server.ts                     # Helmet + Locked CORS + Rate Limit + Body Limit
```

---

## 3. المكونات الأساسية القابلة لإعادة الاستخدام (Reusable Production Core)

دي الملفات الـ 4 اللي بتكتبها **مرة واحدة** في أي مشروع جديد وتعيد استخدامها في كل الـ Features (`Colors`, `Categories`, `Brands`, `SubCategories`, `Products`)!

---

### الملف 1: `src/utils/app-error.ts` — Production `AppError`

```ts
export class AppError extends Error {
  public readonly statusCode: number;

  public readonly status: 'fail' | 'error';

  public readonly isOperational: boolean;

  /**
   * كود ثابت للخطأ (مثل 'NOT_FOUND', 'COLOR_IN_USE', 'DUPLICATE_VALUE')
   * فائدته الذهبية: الـ Frontend يقدر يترجم الرسالة عربي/إنجليزي بسهولة
   * بناءً على `error.code` بدل الاعتماد على نص إنجليزي ممكن يتغير!
   */
  public readonly code: string;

  constructor(message: string, statusCode = 500, code = 'APP_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;
    this.code = code;

    // يحافظ على نظافة الـ Stack Trace في TypeScript / V8
    Error.captureStackTrace(this, this.constructor);
  }
}
```

---

### الملف 2: `src/utils/api-features.ts` — Production Whitelisted `APIFeatures`

**شوف الفرق الجوهري عن نسخة الكورس:**
- ما بيسمحش أبداً بفلترة أي حقل عشوائي أو `operator` خبيث ← بيشتغل بـ **Whitelist** (`allowedFilterFields`, `allowedSortFields`, `allowedSelectFields`).
- بيحمي الـ `limit` بحد أقصى (`maxLimit = 100`) عشان محدش يوقع السيرفر بـ `?limit=999999`.
- بيحمي الـ **Nested Route** (`baseFilter` مثل `{ category: categoryId }`) إنه مستحيل يتغير من الـ query string.
- بينفذ `countDocuments` و `find` **بالتوازي (`Promise.all`)** مع `.lean()` لأعلى سرعة!

```ts
import type { Model, PopulateOptions } from 'mongoose';

const ALLOWED_OPERATORS = new Set(['gte', 'gt', 'lte', 'lt']);

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export interface APIFeaturesOptions {
  /** الحقول المسموح الفلترة بيها من الـ URL (تمنع NoSQL Injection) */
  allowedFilterFields?: string[];
  /** الحقول المسموح الترتيب بيها */
  allowedSortFields?: string[];
  /** الحقول المسموح اختيارها بـ ?fields= */
  allowedSelectFields?: string[];
  /** الحقول اللي بيدور فيها ?keyword= */
  searchFields?: string[];
  /** الترتيب الافتراضي */
  defaultSort?: string;
  /** الحد الأقصى لعدد العناصر في الصفحة الواحدة */
  maxLimit?: number;
  /** الـ Populate الاختياري */
  populate?: PopulateOptions | PopulateOptions[];
}

export interface PaginationResult {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
  next?: number;
  prev?: number;
}

export class APIFeatures<T> {
  private readonly model: Model<T>;

  private readonly queryString: Record<string, unknown>;

  private readonly baseFilter: Record<string, unknown>;

  private readonly options: APIFeaturesOptions;

  private filterQuery: Record<string, unknown> = {};

  private sortBy: string;

  private selectFields = '';

  private page = 1;

  private limit = 10;

  constructor(
    model: Model<T>,
    queryString: Record<string, unknown>,
    options: APIFeaturesOptions = {},
    baseFilter: Record<string, unknown> = {}
  ) {
    this.model = model;
    this.queryString = queryString;
    this.options = options;
    this.baseFilter = baseFilter;
    this.sortBy = options.defaultSort ?? '-createdAt';
  }

  /** 1) فلترة آمنة بالـ Whitelist فقط + معاملات المقارنة المسموحة */
  filter(): this {
    const allowed = new Set(this.options.allowedFilterFields ?? []);

    Object.entries(this.queryString).forEach(([key, rawValue]) => {
      if (!allowed.has(key) || rawValue === undefined || rawValue === '') return;

      // حالة معاملات المقارنة مثل: ?price[gte]=50&price[lte]=500
      if (typeof rawValue === 'object' && rawValue !== null && !Array.isArray(rawValue)) {
        const rangeObj: Record<string, number | string> = {};
        Object.entries(rawValue as Record<string, unknown>).forEach(([op, val]) => {
          if (ALLOWED_OPERATORS.has(op) && (typeof val === 'string' || typeof val === 'number')) {
            const num = Number(val);
            rangeObj[`$${op}`] = Number.isFinite(num) ? num : val;
          }
        });
        if (Object.keys(rangeObj).length > 0) {
          this.filterQuery[key] = rangeObj;
        }
        return;
      }

      // حالة القيمة المباشرة مثل: ?category=65f1...
      if (typeof rawValue === 'string' || typeof rawValue === 'number' || typeof rawValue === 'boolean') {
        this.filterQuery[key] = rawValue;
      }
    });

    return this;
  }

  /** 2) بحث آمن بـ Regex Escaping على الحقول المحددة فقط */
  search(): this {
    const { keyword } = this.queryString;
    const searchFields = this.options.searchFields ?? [];

    if (typeof keyword === 'string' && keyword.trim() && searchFields.length > 0) {
      const safeKeyword = escapeRegex(keyword.trim());
      this.filterQuery.$or = searchFields.map((field) => ({
        [field]: { $regex: safeKeyword, $options: 'i' },
      }));
    }

    return this;
  }

  /** 3) ترتيب آمن بالحقول المسموحة فقط */
  sort(): this {
    const { sort } = this.queryString;
    if (typeof sort === 'string' && sort.trim()) {
      const allowed = new Set(this.options.allowedSortFields ?? []);
      const validSortFields = sort
        .split(',')
        .map((field) => field.trim())
        .filter((field) => {
          const cleanName = field.startsWith('-') ? field.slice(1) : field;
          return allowed.size === 0 || allowed.has(cleanName);
        });

      if (validSortFields.length > 0) {
        this.sortBy = validSortFields.join(' ');
      }
    }

    return this;
  }

  /** 4) تحديد الحقول المسموحة فقط (يمنع كشف حقول حساسة مثل password) */
  limitFields(): this {
    const { fields } = this.queryString;
    if (typeof fields === 'string' && fields.trim()) {
      const allowed = new Set(this.options.allowedSelectFields ?? []);
      const validFields = fields
        .split(',')
        .map((f) => f.trim())
        .filter((f) => allowed.size === 0 || allowed.has(f));

      if (validFields.length > 0) {
        this.selectFields = validFields.join(' ');
      }
    }

    return this;
  }

  /** 5) Pagination مع حد أقصى (maxLimit) لمنع Memory Exhaustion */
  paginate(): this {
    const maxLimit = this.options.maxLimit ?? 100;
    const rawPage = Number(this.queryString.page);
    const rawLimit = Number(this.queryString.limit);

    this.page = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
    this.limit =
      Number.isFinite(rawLimit) && rawLimit >= 1
        ? Math.min(Math.floor(rawLimit), maxLimit)
        : 10;

    return this;
  }

  /** 6) التنفيذ النهائي: تأمين baseFilter + Promise.all + lean() */
  async execute(): Promise<{ data: T[]; pagination: PaginationResult }> {
    // baseFilter (مثل Nested Route :categoryId) يغلب دائماً أي query param!
    const finalFilter = {
      ...this.filterQuery,
      ...this.baseFilter,
    };

    const skip = (this.page - 1) * this.limit;

    let findQuery = this.model
      .find(finalFilter)
      .sort(this.sortBy)
      .skip(skip)
      .limit(this.limit);

    if (this.selectFields) {
      findQuery = findQuery.select(this.selectFields);
    }

    if (this.options.populate) {
      findQuery = findQuery.populate(this.options.populate);
    }

    // تشغيل العدّ والجلب بالتوازي (Parallel) + lean() لأعلى أداء
    const [total, data] = await Promise.all([
      this.model.countDocuments(finalFilter),
      findQuery.lean<T[]>(),
    ]);

    const totalPages = Math.ceil(total / this.limit);

    const pagination: PaginationResult = {
      page: this.page,
      perPage: this.limit,
      total,
      totalPages,
      ...(this.page < totalPages && { next: this.page + 1 }),
      ...(this.page > 1 && { prev: this.page - 1 }),
    };

    return { data, pagination };
  }
}
```

---

### الملف 3: `src/utils/handlers-factory.ts` — Production `handlersFactory` (مع Lifecycle Hooks!)

**إزاي تخلي الـ Factory تفضل DRY وسريعة، وفي نفس الوقت تدعم Business Logic خاص بكل Feature (زي `slug` أو منع حذف لون مستخدم في منتجات)؟**
الحل في الشغل الحقيقي هو **Lifecycle Hooks** (`beforeCreate`, `beforeUpdate`, `beforeDelete`) + الاعتماد على `res.locals.validated` النظيفة (اللي طالعة من Zod)!

```ts
import type { Request, Response } from 'express';
import type { Model, PopulateOptions } from 'mongoose';
import { AppError } from './app-error';
import { APIFeatures, type APIFeaturesOptions } from './api-features';

interface FactoryHooks<TBody = Record<string, unknown>> {
  /** يتنفذ قبل الإنشاء (مثلاً: توليد slug) */
  beforeCreate?: (body: TBody, req: Request) => Promise<TBody> | TBody;
  /** يتنفذ قبل التعديل (مثلاً: تحديث slug لو الاسم اتغير) */
  beforeUpdate?: (
    body: Partial<TBody>,
    id: string,
    req: Request
  ) => Promise<Partial<TBody>> | Partial<TBody>;
  /** يتنفذ قبل الحذف (مثلاً: منع الحذف بـ 409 لو فيه منتجات مرتبطة) */
  beforeDelete?: (id: string, req: Request) => Promise<void> | void;
}

export const handlersFactory = {
  /** GET ALL */
  getAll<T>(model: Model<T>, options: APIFeaturesOptions = {}) {
    return async (req: Request, res: Response) => {
      const query = (res.locals.validated?.query ?? req.query) as Record<string, unknown>;
      const baseFilter = (res.locals.filterObject ?? {}) as Record<string, unknown>;

      const { data, pagination } = await new APIFeatures<T>(
        model,
        query,
        options,
        baseFilter
      )
        .filter()
        .search()
        .sort()
        .limitFields()
        .paginate()
        .execute();

      res.status(200).json({
        status: 'success',
        results: data.length,
        data,
        pagination,
      });
    };
  },

  /** GET ONE */
  getOne<T>(model: Model<T>, populate?: PopulateOptions | PopulateOptions[]) {
    return async (req: Request, res: Response) => {
      const id = (res.locals.validated?.params?.id ?? req.params.id) as string;

      let query = model.findById(id);
      if (populate) {
        query = query.populate(populate);
      }

      const document = await query.lean();
      if (!document) {
        throw new AppError(`No document found for id: ${id}`, 404, 'NOT_FOUND');
      }

      res.status(200).json({
        status: 'success',
        data: document,
      });
    };
  },

  /** CREATE ONE */
  createOne<T, TBody = Record<string, unknown>>(
    model: Model<T>,
    hooks?: Pick<FactoryHooks<TBody>, 'beforeCreate'>
  ) {
    return async (req: Request, res: Response) => {
      // نقرأ البيانات النظيفة من Zod (مش req.body الخام!)
      let payload = (res.locals.validated?.body ?? {}) as TBody;

      if (hooks?.beforeCreate) {
        payload = await hooks.beforeCreate(payload, req);
      }

      const document = await model.create(payload);

      res.status(201).json({
        status: 'success',
        data: document.toObject(),
      });
    };
  },

  /** UPDATE ONE (PATCH) */
  updateOne<T, TBody = Record<string, unknown>>(
    model: Model<T>,
    hooks?: Pick<FactoryHooks<TBody>, 'beforeUpdate'>
  ) {
    return async (req: Request, res: Response) => {
      const id = (res.locals.validated?.params?.id ?? req.params.id) as string;
      let payload = (res.locals.validated?.body ?? {}) as Partial<TBody>;

      if (hooks?.beforeUpdate) {
        payload = await hooks.beforeUpdate(payload, id, req);
      }

      const document = await model
        .findByIdAndUpdate(id, payload, {
          new: true,
          runValidators: true,
        })
        .lean();

      if (!document) {
        throw new AppError(`No document found for id: ${id}`, 404, 'NOT_FOUND');
      }

      res.status(200).json({
        status: 'success',
        data: document,
      });
    };
  },

  /** DELETE ONE */
  deleteOne<T>(
    model: Model<T>,
    hooks?: Pick<FactoryHooks, 'beforeDelete'>
  ) {
    return async (req: Request, res: Response) => {
      const id = (res.locals.validated?.params?.id ?? req.params.id) as string;

      if (hooks?.beforeDelete) {
        await hooks.beforeDelete(id, req);
      }

      const document = await model.findByIdAndDelete(id);
      if (!document) {
        throw new AppError(`No document found for id: ${id}`, 404, 'NOT_FOUND');
      }

      res.status(204).send();
    };
  },
};
```

> **بص على جمال التصميم ده:**
> - **لا يوجد `express-async-handler`** (لأن Express 5 بيمسك أي `throw new AppError(...)` جوه `async` تلقائياً!).
> - **لا يوجد Mass Assignment** لأن `createOne` و `updateOne` بيقرأوا `res.locals.validated.body` المنظّف بـ Zod.
> - **مرونة كاملة** بفضل `beforeCreate` / `beforeUpdate` / `beforeDelete` — تقدر تحقن أي Business Logic خاص بالـ Feature من غير ما تعيد كتابة كود الـ CRUD!

---

### الملف 4: `src/middlewares/validate.middleware.ts` — Zod Validation Middleware

```ts
import type { NextFunction, Request, Response } from 'express';
import type { ZodObject, ZodRawShape } from 'zod';

export const validate =
  (schema: ZodObject<ZodRawShape>) =>
  async (req: Request, res: Response, next: NextFunction) => {
    const parsed = await schema.parseAsync({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    res.locals.validated = parsed;
    next();
  };
```

---

## 4. تطبيق Feature الـ `Colors` الكاملة باستخدام الـ Core اللي فوق!

شوف بعد ما جهّزنا `AppError` + `APIFeatures` + `handlersFactory` + `validate`، ملفات Feature الـ **Colors** بقت نظيفة وصغيرة وإنتاجية 100% إزاي!

---

### الملف 5: `src/features/colors/color.model.ts`

```ts
import mongoose, { Schema, type Document } from 'mongoose';

export interface IColor extends Document {
  name: string;
  slug: string;
  hexCode: string;
  createdAt: Date;
  updatedAt: Date;
}

const colorSchema = new Schema<IColor>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 2,
      maxlength: 32,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    hexCode: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },
  },
  {
    timestamps: true,
    versionKey: false, // يخفي __v تلقائياً
  }
);

colorSchema.index({ createdAt: -1 });

export const ColorModel = mongoose.model<IColor>('Color', colorSchema);
```

---

### الملف 6: `src/features/colors/color.schema.ts`

```ts
import { z } from 'zod';

const MONGO_ID_REGEX = /^[0-9a-fA-F]{24}$/;
const HEX_COLOR_REGEX = /^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/;

export const colorIdParamSchema = z.object({
  params: z.object({
    id: z.string().regex(MONGO_ID_REGEX, 'Invalid color ID format'),
  }),
});

export const createColorSchema = z.object({
  body: z
    .object({
      name: z
        .string()
        .trim()
        .min(2, 'Color name must be at least 2 characters')
        .max(32, 'Color name must be at most 32 characters'),
      hexCode: z
        .string()
        .trim()
        .toUpperCase()
        .regex(HEX_COLOR_REGEX, 'Invalid hexCode format (expected #FFF or #FFFFFF)'),
    })
    .strip(), // يمسح أي حقول زيادة تلقائياً!
});

export const updateColorSchema = z.object({
  params: colorIdParamSchema.shape.params,
  body: createColorSchema.shape.body
    .partial()
    .refine((data) => Object.keys(data).length > 0, {
      message: 'At least one field (name or hexCode) must be provided',
    }),
});

export const listColorsQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
    keyword: z.string().trim().max(64).optional(),
    hexCode: z.string().trim().toUpperCase().optional(),
    sort: z.string().trim().optional(),
    fields: z.string().trim().optional(),
  }),
});

export type CreateColorInput = z.infer<typeof createColorSchema>['body'];
export type UpdateColorInput = z.infer<typeof updateColorSchema>['body'];
export type ListColorsQuery = z.infer<typeof listColorsQuerySchema>['query'];
```

---

### الملف 7: `src/features/colors/color.controller.ts` — الدمج الكامل مع `handlersFactory` + `APIFeatures` + `AppError`!

```ts
import slugify from 'slugify';
import { ColorModel, type IColor } from './color.model';
import { ProductModel } from '../products/product.model';
import { handlersFactory } from '../../utils/handlers-factory';
import { AppError } from '../../utils/app-error';
import type { CreateColorInput } from './color.schema';

export const colorController = {
  // GET /api/v1/colors (مربوط بـ Production APIFeatures بالـ Whitelist!)
  getAll: handlersFactory.getAll<IColor>(ColorModel, {
    allowedFilterFields: ['hexCode', 'name'],
    allowedSortFields: ['name', 'createdAt'],
    allowedSelectFields: ['name', 'slug', 'hexCode', 'createdAt', 'updatedAt'],
    searchFields: ['name', 'slug'],
    defaultSort: '-createdAt',
    maxLimit: 100,
  }),

  // GET /api/v1/colors/:id
  getOne: handlersFactory.getOne<IColor>(ColorModel),

  // POST /api/v1/colors (توليد الـ slug في beforeCreate hook بدل الـ Validation!)
  create: handlersFactory.createOne<IColor, CreateColorInput & { slug?: string }>(
    ColorModel,
    {
      beforeCreate: (body) => ({
        ...body,
        slug: slugify(body.name, { lower: true, strict: true }),
      }),
    }
  ),

  // PATCH /api/v1/colors/:id (تحديث الـ slug فقط لو الاسم اتبعت في التعديل الجزئي)
  update: handlersFactory.updateOne<IColor, CreateColorInput & { slug?: string }>(
    ColorModel,
    {
      beforeUpdate: (body) => ({
        ...body,
        ...(body.name && {
          slug: slugify(body.name, { lower: true, strict: true }),
        }),
      }),
    }
  ),

  // DELETE /api/v1/colors/:id (Safe Delete باستخدام AppError 409 Conflict!)
  remove: handlersFactory.deleteOne<IColor>(ColorModel, {
    beforeDelete: async (id) => {
      const isUsedByProducts = await ProductModel.exists({ colors: id });
      if (isUsedByProducts) {
        throw new AppError(
          'Cannot delete this color because products are currently using it',
          409,
          'COLOR_IN_USE'
        );
      }
    },
  }),
};
```

> **تخيل كمية القوة والبساطة في الـ 45 سطر دول!**
> 1. نفس سرعة وبساطة `handlersFactory` اللي حبيتها.
> 2. محمي ضد **Mass Assignment** (Zod `.strip()` + `res.locals.validated`).
> 3. محمي ضد **NoSQL Injection** (`allowedFilterFields`, `allowedSortFields`, `allowedSelectFields`).
> 4. محمي ضد **Memory Exhaustion** (`maxLimit: 100`).
> 5. سريع جداً (`Promise.all` + `.lean()` + DB Indexes).
> 6. آمن على سلامة البيانات (**`409 COLOR_IN_USE`** لو حاولت تحذف لون مرتبط بمنتجات).

---

### الملف 8: `src/features/colors/color.routes.ts`

```ts
import { Router } from 'express';
import { colorController } from './color.controller';
import { validate } from '../../middlewares/validate.middleware';
import { protect, restrictTo } from '../../middlewares/auth.middleware';
import {
  colorIdParamSchema,
  createColorSchema,
  listColorsQuerySchema,
  updateColorSchema,
} from './color.schema';

const router = Router();

router
  .route('/')
  .get(validate(listColorsQuerySchema), colorController.getAll)
  .post(
    protect,
    restrictTo('admin'),
    validate(createColorSchema),
    colorController.create
  );

router
  .route('/:id')
  .get(validate(colorIdParamSchema), colorController.getOne)
  .patch(
    protect,
    restrictTo('admin'),
    validate(updateColorSchema),
    colorController.update
  )
  .delete(
    protect,
    restrictTo('admin'),
    validate(colorIdParamSchema),
    colorController.remove
  );

export default router;
```

---

### الملف 9: `src/middlewares/error.middleware.ts` + `src/server.ts`

#### `src/middlewares/error.middleware.ts`
```ts
import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../utils/app-error';

export const globalErrorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  // 1) أخطاء Zod -> 400
  if (err instanceof ZodError) {
    return res.status(400).json({
      status: 'fail',
      code: 'VALIDATION_ERROR',
      message: 'Validation failed',
      errors: err.issues.map((issue) => ({
        path: issue.path.slice(1).join('.'),
        message: issue.message,
      })),
    });
  }

  // 2) أخطاء Duplicate Key (Mongo 11000) -> 409 Conflict
  if (typeof err === 'object' && err !== null && 'code' in err && err.code === 11000) {
    const keyValue = (err as { keyValue?: Record<string, unknown> }).keyValue ?? {};
    const field = Object.keys(keyValue)[0] ?? 'field';
    return res.status(409).json({
      status: 'fail',
      code: 'DUPLICATE_VALUE',
      message: `Duplicate value for ${field}: "${keyValue[field]}"`,
    });
  }

  // 3) أخطاء AppError (404, 409, 401, 403...)
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: err.status,
      code: err.code,
      message: err.message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
  }

  // 4) خطأ غير متوقع -> نسجله في Logs ونخفي تفاصيله عن المستخدم في Production
  console.error('UNEXPECTED ERROR:', err);
  return res.status(500).json({
    status: 'error',
    code: 'INTERNAL_SERVER_ERROR',
    message:
      process.env.NODE_ENV === 'development' && err instanceof Error
        ? err.message
        : 'Internal server error',
  });
};
```

#### `src/server.ts`
```ts
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import colorRoutes from './features/colors/color.routes';
import { AppError } from './utils/app-error';
import { globalErrorHandler } from './middlewares/error.middleware';

const app = express();

app.set('query parser', 'extended');
app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL, // مثلاً https://mystore.com
    credentials: true,
  })
);
app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
);
app.use(express.json({ limit: '10kb' }));

app.use('/api/v1/colors', colorRoutes);

app.use((req, _res, next) => {
  next(new AppError(`Can't find ${req.originalUrl}`, 404, 'ROUTE_NOT_FOUND'));
});

app.use(globalErrorHandler);
```

---

## 5. إمتى تستخدم `handlersFactory` وإمتى تكتب `Service` مستقل؟

| نوع الـ Feature | تستخدم إيه؟ | السبب |
| :--- | :--- | :--- |
| **Lookup & CRUD Resources** (`Colors`, `Brands`, `Categories`, `SubCategories`, `Coupons`) | **`handlersFactory` + Hooks** | العمليات متكررة 90%، والـ Hooks (`beforeCreate` / `beforeDelete`) بتغطي الـ 10% المختلفة بنظافة |
| **Complex Business Logic** (`Orders`, `Checkout`, `Cart`, `Stripe Webhooks`, `Auth / OTP`) | **`Service` مستقل** | فيها Transactions، حسابات أسعار وخصومات، تقليل مخزون (`stock`)، إرسال إيميلات — ما ينفعش تتحشر في Factory عامة |

---

## 6. الميزة الذهبية ليك كـ Frontend Engineer: مشاركة الـ Schema!

في مشروع Full-Stack (Monorepo):
- بتحط `color.schema.ts` في `packages/shared`.
- **في الـ Backend:** `validate(createColorSchema)`.
- **في الـ Frontend:** `zodResolver(createColorSchema.shape.body)` في React Hook Form + `CreateColorInput` في `useMutation` + ترجمة الأخطاء تلقائياً من `error.code` (`COLOR_IN_USE`, `DUPLICATE_VALUE`, `VALIDATION_ERROR`)!
