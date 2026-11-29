# E-Commerce REST API — Frontend Integration Guide

دليل شامل ومفصّل لمطوّري الـ **Frontend** لاستخدام جميع الـ APIs الخاصة بمشروع **E-Commerce API (Node.js + Express 5 + TypeScript + Zod + MongoDB)**، يشمل الـ Endpoints، الفلترة، الترتيب، البحث، الـ Pagination، الـ Field Limiting، الـ Nested Routes، قواعد الـ Validation، صيغة الأخطاء، وملف **Postman Collection** جاهز للاستيراد.

---

## فهرس المحتويات (Table of Contents)

1. [معلومات أساسية (Base URL & Headers)](#1-معلومات-أساسية-base-url--headers)
2. [تشغيل المشروع محلياً والأوامر المتاحة](#2-تشغيل-المشروع-محلياً-والأوامر-المتاحة)
3. [استيراد ملف Postman الجاهز](#3-استيراد-ملف-postman-الجاهز)
4. [ملخص سريع لكل الـ Endpoints](#4-ملخص-سريع-لكل-الـ-endpoints)
5. [الـ Pagination والفلترة والترتيب والبحث (Query Features)](#5-الـ-pagination-والفلترة-والترتيب-والبحث-query-features)
6. [الـ Nested Routes (المسارات المتداخلة)](#6-الـ-nested-routes-المسارات-المتداخلة)
7. [توثيق الـ APIs بالتفصيل](#7-توثيق-الـ-apis-بالتفصيل)
   - [Categories API](#71-categories-api)
   - [SubCategories API](#72-subcategories-api)
   - [Brands API](#73-brands-api)
   - [Colors API](#74-colors-api)
   - [Products API](#75-products-api)
8. [أمثلة جاهزة للـ Frontend (Axios / Fetch)](#8-أمثلة-جاهزة-للـ-frontend-axios--fetch)
9. [صيغة الأخطاء ومعالجتها (Error Handling)](#9-صيغة-الأخطاء-ومعالجتها-error-handling)

---

## 1. معلومات أساسية (Base URL & Headers)

| الإعداد | القيمة |
| :--- | :--- |
| **Base URL (Local)** | `http://localhost:8000/api/v1` |
| **Default Port** | `8000` (أو قيمة `PORT` في ملف `.env`) |
| **Tech Stack** | Node.js + Express 5 + **TypeScript** + **Zod** + Mongoose 9 |
| **Request Format** | `JSON` (`Content-Type: application/json`) |
| **CORS** | مفعّل (`Access-Control-Allow-Origin: *`) لجميع الـ Methods (`GET, POST, PUT, PATCH, DELETE, OPTIONS`) |
| **Authentication** | غير مفعّل حالياً (لا حاجة لإرسال `Authorization` header في النسخة الحالية) |

---

## 2. تشغيل المشروع محلياً والأوامر المتاحة

### متغيرات البيئة المطلوبة (`.env`)

```env
PORT=8000
NODE_ENV=development
DB_URL=mongodb+srv://<username>:<password>@<cluster>/<db_name>
```

### أوامر التشغيل والتطوير (`npm scripts`)

```bash
npm install          # تثبيت الحزم
npm run dev          # تشغيل السيرفر مع Hot-Reload عبر tsx watch
npm run typecheck    # فحص أنواع TypeScript بدون بناء (tsc --noEmit)
npm run build        # بناء المشروع داخل dist/ (tsc)
npm start            # تشغيل النسخة المبنية (node dist/server.js)
npm run lint         # فحص ESLint على src/**/*.ts
npm run seed:import  # إضافة بيانات المنتجات التجريبية
npm run seed:destroy # حذف جميع المنتجات من قاعدة البيانات
```

---

## 3. استيراد ملف Postman الجاهز

يوجد في جذر المشروع ملف **`E-Commerce-API.postman_collection.json`** جاهز للاستيراد مباشرة في **Postman** ويحتوي على:
- جميع الـ Endpoints مقسّمة في مجلدات منظّمة (`Categories`, `SubCategories`, `Nested Routes`, `Brands`, `Colors`, `Products`, `Products Query Features`, `Error Scenarios`).
- متغيرات Collection جاهزة (`baseUrl`, `categoryId`, `subCategoryId`, `brandId`, `colorId`, `productId`) مع **Test Scripts** تحفظ الـ IDs تلقائياً عند إنشاء عنصر جديد (`POST`).
- **Saved Example Responses** لكل Endpoint لحالات **النجاح (200 / 201 / 204)** وحالات **الفشل (400 Zod Validation / 400 Duplicate / 404 Not Found)**.

---

## 4. ملخص سريع لكل الـ Endpoints

| Resource | Method | Endpoint | الوصف |
| :--- | :--- | :--- | :--- |
| **Categories** | `GET` / `POST` | `/api/v1/categories` | جلب كل التصنيفات / إنشاء تصنيف |
| | `GET` / `PUT` / `DELETE` | `/api/v1/categories/:id` | جلب / تعديل / حذف تصنيف |
| **SubCategories (Direct)** | `GET` / `POST` | `/api/v1/subcategories` | جلب كل التصنيفات الفرعية / إنشاء تصنيف فرعي |
| | `GET` / `PUT` / `DELETE` | `/api/v1/subcategories/:id` | جلب / تعديل / حذف تصنيف فرعي |
| **SubCategories (Nested)** | `GET` / `POST` | `/api/v1/categories/:categoryId/subcategories` | جلب / إنشاء تصنيفات فرعية لتصنيف معين |
| | `GET` / `PUT` / `DELETE` | `/api/v1/categories/:categoryId/subcategories/:id` | جلب / تعديل / حذف عبر المسار المتداخل |
| **Brands** | `GET` / `POST` | `/api/v1/brands` | جلب كل الماركات / إنشاء ماركة |
| | `GET` / `PUT` / `DELETE` | `/api/v1/brands/:id` | جلب / تعديل / حذف ماركة |
| **Colors** | `GET` / `POST` | `/api/v1/colors` | جلب كل الألوان / إنشاء لون جديد |
| | `GET` / `PUT` / `DELETE` | `/api/v1/colors/:id` | جلب / تعديل جزئي / حذف لون |
| **Products** | `GET` / `POST` | `/api/v1/products` | جلب المنتجات / إنشاء منتج |
| | `GET` / `PUT` / `DELETE` | `/api/v1/products/:id` | جلب / تعديل جزئي / حذف منتج |

---

## 5. الـ Pagination والفلترة والترتيب والبحث (Query Features)

جميع مسارات `GET` للقوائم تستخدم `APIFeatures` موحّد وتدعم نفس الـ Query Parameters:

| Endpoint | Pagination (`page`, `limit`) | Filtering & Operators | Sorting (`sort`) | Field Limiting (`fields`) | Search (`keyword`) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `GET /api/v1/products` | ✅ (max 100) | ✅ | ✅ | ✅ | ✅ (`title`, `description`) |
| `GET /api/v1/categories` | ✅ (max 100) | ✅ | ✅ | ✅ | ✅ (`name`, `slug`) |
| `GET /api/v1/subcategories` | ✅ (max 100) | ✅ | ✅ | ✅ | ✅ (`name`, `slug`) |
| `GET /api/v1/categories/:categoryId/subcategories` | ✅ (max 100) | ✅ (تلقائي بـ `categoryId`) | ✅ | ✅ | ✅ (`name`, `slug`) |
| `GET /api/v1/brands` | ✅ (max 100) | ✅ | ✅ | ✅ | ✅ (`name`, `slug`) |
| `GET /api/v1/colors` | ✅ (max 100) | ✅ | ✅ | ✅ | ✅ (`name`, `slug`) |

### 5.1 Pagination (`page`, `limit`)
- الافتراضي: `page=1`، `limit=5` (وبحد أقصى `100` عنصر في الصفحة).
- شكل الرد الموحّد:
```json
{
  "status": "success",
  "results": 5,
  "data": [ ... ],
  "pagination": {
    "page": 2,
    "per_page": 5,
    "total": 18,
    "totalPages": 4,
    "next": 3,
    "prev": 1
  }
}
```

### 5.2 Filtering & Range Operators (`gte`, `gt`, `lte`, `lt`)
```http
GET /api/v1/products?category=65f1a2b3c4d5e6f7a8b9c0d1&brand=65f1c222c4d5e6f7a8b9c222
GET /api/v1/products?price[gte]=50&price[lte]=500&ratingsAvg[gte]=4&stock[gt]=0
GET /api/v1/products?colors=65f1e444c4d5e6f7a8b9c444
```

### 5.3 Sorting (`sort`)
- الافتراضي: `-createdAt`. بدون `-` تصاعدي، مع `-` تنازلي، افصل بين أكثر من حقل بـ `,`:
```http
GET /api/v1/products?sort=-ratingsAvg,price
```

### 5.4 Field Limiting (`fields`)
```http
GET /api/v1/products?fields=title,price,priceAfterDiscount,imageCover,ratingsAvg
```

### 5.5 Search (`keyword`)
```http
GET /api/v1/products?keyword=iphone
GET /api/v1/colors?keyword=red
```

---

## 6. الـ Nested Routes (المسارات المتداخلة)

- **`GET /api/v1/categories/:categoryId/subcategories?page=1&limit=10&sort=name`**: يجلب التصنيفات الفرعية التابعة لـ `:categoryId` فقط (مع حماية ضد تجاوز `?category=` في الـ query string، وحساب `pagination.total` الخاص بهذا التصنيف فقط).
- **`POST /api/v1/categories/:categoryId/subcategories`**: أرسل `{ "name": "Smartphones" }` فقط وسيتم حقن `category` تلقائياً من `:categoryId`.
- **`GET / PUT / DELETE /api/v1/categories/:categoryId/subcategories/:id`**: مدعومة بالكامل عبر `mergeParams: true`.

---

## 7. توثيق الـ APIs بالتفصيل

### 7.1 Categories API (`/api/v1/categories`)
- `POST /api/v1/categories` → Body: `{ "name": "Electronics", "image": "..." }` (`name`: 3–32 حرف، فريد) → `201 Created`
- `PUT /api/v1/categories/:id` → Body: `{ "name": "Consumer Electronics", "image": "..." }` → `200 OK`
- `DELETE /api/v1/categories/:id` → `204 No Content`

### 7.2 SubCategories API (`/api/v1/subcategories`)
- `POST /api/v1/subcategories` → Body: `{ "name": "Smartphones", "category": "<categoryId>" }` (`name`: 2–32 حرف، `category` موجود في DB) → `201 Created`
- `PUT /api/v1/subcategories/:id` → `200 OK`
- `DELETE /api/v1/subcategories/:id` → `204 No Content`

### 7.3 Brands API (`/api/v1/brands`)
- `POST /api/v1/brands` → Body: `{ "name": "Apple", "image": "..." }` (`name`: 3–32 حرف، فريد) → `201 Created`
- `PUT /api/v1/brands/:id` → `200 OK`
- `DELETE /api/v1/brands/:id` → `204 No Content`

### 7.4 Colors API (`/api/v1/colors`)
- **Fields:** `name` (2–32 حرف، فريد)، `slug` (تلقائي)، `hexCode` (فريد، صيغة `#FFF` أو `#FFFFFF`، يتحول تلقائياً لأحرف كبيرة uppercase).
- `GET /api/v1/colors?page=1&limit=10&keyword=red&sort=name` → `200 OK`
- `POST /api/v1/colors` → `201 Created`
  ```json
  {
    "name": "Midnight Red",
    "hexCode": "#ff0000"
  }
  ```
- `PUT /api/v1/colors/:id` (يدعم التعديل الجزئي Partial Update — عدّل `name` أو `hexCode` أو كليهما) → `200 OK`
- `DELETE /api/v1/colors/:id` → `204 No Content`

### 7.5 Products API (`/api/v1/products`)
- **Populated Fields:** في `GET /api/v1/products` و `GET /api/v1/products/:id` يرجع `category` كـ `{ _id, name }` و `colors` كمصفوفة من `{ _id, name, hexCode }`.
- **POST Body:**
  ```json
  {
    "title": "iPhone 16 Pro",
    "description": "Latest flagship smartphone with titanium design and pro camera system.",
    "stock": 25,
    "price": 1199,
    "priceAfterDiscount": 1099,
    "imageCover": "https://example.com/images/iphone-16-pro.jpg",
    "images": ["https://example.com/images/iphone-1.jpg"],
    "colors": ["65f1e444c4d5e6f7a8b9c444"],
    "ratingsAvg": 4.8,
    "ratingCount": 42,
    "sold": 12,
    "brand": "65f1c222c4d5e6f7a8b9c222",
    "category": "65f1a2b3c4d5e6f7a8b9c0d1",
    "subcategory": ["65f1b111c4d5e6f7a8b9c111"]
  }
  ```
- **PUT Body:** يدعم التعديل الجزئي (أرسل الحقول المراد تعديلها فقط، ويجب إرسال حقل واحد على الأقل).
- **DELETE:** يرجع `204 No Content`.

---

## 8. أمثلة جاهزة للـ Frontend (Axios / Fetch)

```ts
import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost:8000/api/v1',
  headers: { 'Content-Type': 'application/json' }
});

export async function fetchProducts(filters: {
  page?: number;
  limit?: number;
  category?: string;
  brand?: string;
  colors?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
  sort?: string;
  fields?: string;
  keyword?: string;
}) {
  const params = new URLSearchParams();
  params.set('page', String(filters.page ?? 1));
  params.set('limit', String(filters.limit ?? 12));

  if (filters.category) params.set('category', filters.category);
  if (filters.brand) params.set('brand', filters.brand);
  if (filters.colors) params.set('colors', filters.colors);
  if (filters.minPrice !== undefined) params.set('price[gte]', String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.set('price[lte]', String(filters.maxPrice));
  if (filters.minRating !== undefined) params.set('ratingsAvg[gte]', String(filters.minRating));
  if (filters.sort) params.set('sort', filters.sort);
  if (filters.fields) params.set('fields', filters.fields);
  if (filters.keyword) params.set('keyword', filters.keyword);

  const { data } = await api.get(`/products?${params.toString()}`);
  return data;
}
```

---

## 9. صيغة الأخطاء ومعالجتها (Error Handling)

| HTTP Status | السبب | شكل الـ Response |
| :---: | :--- | :--- |
| **`400`** | خطأ Validation من **Zod** | `{ "status": "fail", "message": "Validation failed", "errors": [{ "path": "hexCode", "message": "..." }] }` |
| **`400`** | قيمة مكررة (`unique`) أو `CastError` | `{ "status": "fail", "message": "Duplicate value for name: \"Red\". Please use another value." }` |
| **`404`** | العنصر غير موجود بالـ ID أو المسار غير موجود | `{ "status": "fail", "message": "No document for this id ..." }` |
| **`500`** | خطأ داخلي غير متوقع في السيرفر | `{ "status": "error", "message": "..." }` |

### مثال خطأ Validation من Zod (`400 Bad Request`)

```json
{
  "status": "fail",
  "message": "Validation failed",
  "errors": [
    {
      "path": "hexCode",
      "message": "Invalid hexCode format (expected #FFF or #FFFFFF)"
    }
  ]
}
```

### ربط أخطاء Zod بفورم الـ Frontend

```ts
if (!res.ok && Array.isArray(data.errors)) {
  const fieldErrors = Object.fromEntries(
    data.errors.map((err: { path: string; message: string }) => [err.path, err.message])
  );
}
```
