# E-Commerce REST API

A production-ready, modular **E-Commerce REST API** built with **Node.js**, **Express 5**, **TypeScript**, **MongoDB (Mongoose 9)**, **Zod 4**, and **Stripe** — engineered with layered security, image processing, advanced query features, and serverless deployment support on **Vercel**.

- **Live Base URL (Production):** https://e-commerce-api-nodejs-three.vercel.app
- **API Prefix:** `/api/v1`
- **Health Check:** https://e-commerce-api-nodejs-three.vercel.app/
- **Local Default:** `http://localhost:8000/api/v1`

---

## Table of Contents

1. [Key Features](#key-features)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Getting Started](#getting-started)
5. [Environment Variables](#environment-variables)
6. [Available Scripts](#available-scripts)
7. [Localization (i18n — `ar` & `en`)](#localization-i18n--ar--en)
8. [Security Architecture](#security-architecture)
9. [API Endpoints Reference](#api-endpoints-reference)
10. [Query Engine (`APIFeatures`)](#query-engine-apifeatures)
11. [Image Upload & Processing](#image-upload--processing)
12. [Payments & Stripe Webhooks](#payments--stripe-webhooks)
13. [Error Handling](#error-handling)
14. [Postman Collection](#postman-collection)
15. [Deploying to Vercel](#deploying-to-vercel)
16. [Author & License](#author--license)

---

## Key Features

### Catalog & Storefront
- **Categories & SubCategories** — Full CRUD with automatic URL slugs and nested routes (`/categories/:categoryId/subcategories`).
- **Brands, Colors & Sizes** — Manage brands with logo uploads, unique validated hex colors (`#FFF` / `#FFFFFF`, auto-uppercased), and product sizes.
- **Products** — Full CRUD with populated relations (`category`, `colors`, `sizes`, `reviews`), stock & sold tracking, discount pricing, average ratings (`ratingsAvg`, `ratingCount`), single cover image + up to 5 gallery images.
- **Reviews & Ratings** — Direct and nested routes (`/products/:productId/reviews`) with ownership enforcement and product rating aggregation.

### Authentication, Authorization & Accounts
- **JWT Authentication** — Sign up, log in, log out, and token verification via `Authorization: Bearer <token>`.
- **Role-Based Access Control (RBAC)** — Distinct permissions for `user`, `manager`, and `admin`.
- **Session Invalidation** — Automatically invalidates tokens issued before a user logs out (`logoutAt`), changes their password (`changePasswordAt`), or is force-logged out by an admin.
- **Account Deactivation & Reactivation** — Users can soft-delete/deactivate their accounts; admins can reactivate or permanently delete users.
- **Password Reset via Email** — 6-digit reset code hashed with Node `crypto` and emailed via `nodemailer`, with expiration and verification state checks.
- **Sanitized Auth Responses** — `sanitizeUser()` strips internal DB fields on signup/login; Mongoose `toJSON` removes `password`, reset tokens, `logoutAt`, `changePasswordAt`, and `__v`.

### Shopping, Checkout & Payments
- **Wishlist** — Toggle products in/out of the logged-in user's wishlist and clear all items.
- **Addresses** — Manage multiple saved shipping addresses per user (add, view single/all, remove, clear).
- **Coupons** — Admin & Manager CRUD for discount coupons applied to shopping carts.
- **Shopping Cart** — Add/update/remove items, stock validation, lightweight `/cart/count` endpoint for navbar badges, coupon discount calculation, and unified populated responses.
- **Orders (Cash & Card)** — Cash-on-delivery orders and **Stripe Checkout** online card sessions (EGP), automatic stock decrement & sold count increment via `bulkWrite`, cart clearing, and admin/manager paid & delivered status updates.
- **Stripe Webhook Integration** — Signature-verified `POST /webhook` handling `checkout.session.completed` to automatically create paid card orders (`paymentMethodType: 'card'`, `isPaid: true`).

### Security Hardening (Layered Defense)
- **Anti-CSRF Protection** — Stateless **Signed Double-Submit Cookie** (HMAC-SHA256 + `crypto.timingSafeEqual`) enforced strictly on state-changing HTTP methods (`POST`, `PUT`, `PATCH`, `DELETE`), with safe methods (`GET`, `HEAD`, `OPTIONS`) and Stripe `/webhook` excluded.
- **Rate Limiting** — `express-rate-limit` (`300 req / 15 min` on `/api`, `20 req / 15 min` on authentication routes).
- **NoSQL Injection Prevention** — `express-mongo-sanitize` strips `$` and `.` operator keys.
- **XSS Sanitization** — Recursive `xss` middleware sanitizes `req.body`, `req.query`, and `req.params` while keeping password fields untouched before hashing.
- **HTTP Parameter Pollution (HPP)** — `hpp` with Express 5 `req.query` materialization and a whitelist for legitimate multi-value filter parameters.
- **Payload Size Limits** — `50kb` max JSON body (`express.json`) and `5MB` max per uploaded image (`multer`).
- **CORS & Compression** — Credential-aware CORS (`origin: true, credentials: true`) and Gzip response compression (`compression`).

### Architecture & Performance
- **Strict TypeScript + Zod 4 Validation** — Centralized schema validation returning structured `422 Unprocessable Entity` errors with field paths.
- **Full Localization (`ar` & `en`)** — Powered by `i18n` (`Accept-Language` header or `?lang=`, defaulting to **`ar`**) for all API messages, errors, and password-reset emails, plus bilingual `{ en, ar }` catalog storage for Categories, SubCategories, Brands, Colors, and Products (with `?lang=all` raw mode for Admin edit forms).
- **Generic `handlersFactory`** — Reusable CRUD factory (`getAll`, `getOne`, `createOne`, `updateOne`, `deleteOne`) executing parallel `countDocuments` + query fetch via `Promise.all`.
- **Express 5 Ready** — Extended query parser (`?price[gte]=100`), native async error forwarding, safe wildcard preflight (`/.*/`), and materialized `req.query`.
- **Vercel Serverless Ready** — `vercel.json` Express preset, cached MongoDB connection across warm invocations, `trust proxy`, lazy Stripe initialization, and strict CommonJS runtime compatibility.

---

## Tech Stack

| Category | Technology |
| :--- | :--- |
| **Runtime & Language** | Node.js, TypeScript 5 |
| **Framework** | Express 5 |
| **Database & ODM** | MongoDB, Mongoose 9 |
| **Validation** | Zod 4 |
| **Authentication & Crypto** | `jsonwebtoken`, `bcryptjs`, Node `crypto` |
| **Payments** | Stripe (`checkout.sessions` + `webhooks`) |
| **Email** | Nodemailer (SMTP) |
| **File Upload & Imaging** | Multer (memory storage), Sharp (resize & JPEG optimization) |
| **Security Middleware** | `express-rate-limit`, `express-mongo-sanitize`, `xss`, `hpp`, `cookie-parser`, custom HMAC Anti-CSRF |
| **Localization (i18n)** | `i18n` (`locales/ar.json`, `locales/en.json`) + `{ en, ar }` catalog localizer |
| **Utilities & Performance** | `cors`, `compression`, `morgan`, `slugify`, `dotenv` |
| **Tooling & Quality** | `tsx`, ESLint, Prettier |
| **Deployment** | Vercel Serverless Functions (Express preset) |

---

## Project Structure

```text
E-commerce-api-Nodejs/
├── locales/
│   ├── ar.json                         # Arabic system messages, errors & email templates (default)
│   └── en.json                         # English system messages, errors & email templates
├── src/
│   ├── app.ts                          # Express app setup, security stack, routes, error handler
│   ├── server.ts                       # Local HTTP listener (guarded for Vercel) + default export
│   ├── config/
│   │   ├── database.ts                 # Cached Mongoose connection (serverless-safe)
│   │   └── i18n.ts                     # i18n configuration (ar default, Accept-Language, ?lang=)
│   ├── routes/
│   │   └── index.ts                    # Central route mounting (/api/v1/*)
│   ├── modules/
│   │   ├── addresses/                  # User saved shipping addresses
│   │   ├── auth/                       # Signup, login, logout, password reset, JWT & RBAC guards
│   │   ├── brands/                     # Brand CRUD + logo upload/resize
│   │   ├── cart/                       # User cart, count badge, coupon application
│   │   ├── categories/                 # Category CRUD + image upload + nested subcategories
│   │   ├── colors/                     # Color CRUD with hex code validation
│   │   ├── coupons/                    # Discount coupon CRUD (admin/manager)
│   │   ├── orders/                     # Cash orders, Stripe checkout, webhook, paid/delivered
│   │   ├── products/                   # Product CRUD + cover/gallery uploads + nested reviews
│   │   ├── reviews/                    # Product reviews & ratings (direct & nested)
│   │   ├── sizes/                      # Product size CRUD
│   │   ├── subcategories/              # SubCategory CRUD (direct & nested)
│   │   ├── users/                      # /me profile + admin user management + avatar upload
│   │   └── wishlist/                   # User product wishlist
│   ├── shared/
│   │   ├── middlewares/
│   │   │   ├── csrf.middleware.ts      # Signed Double-Submit Cookie Anti-CSRF
│   │   │   ├── error.middleware.ts     # Global error handler (Zod, Mongo, JWT, 413, dev/prod)
│   │   │   ├── rateLimit.middleware.ts # API & Auth rate limiters
│   │   │   ├── upload.middleware.ts    # Multer memory storage + image filter + 5MB limit
│   │   │   ├── validate.middleware.ts  # Zod request validator middleware
│   │   │   └── xss.middleware.ts       # Recursive XSS sanitizer (skips password fields)
│   │   ├── utils/
│   │   │   ├── apiFeatures.ts          # Filter, search, sort, fields, pagination
│   │   │   ├── appError.ts             # Custom operational error class
│   │   │   ├── createToken.ts          # JWT signer
│   │   │   ├── handlersFactory.ts      # Generic CRUD controller factory (with auto localization)
│   │   │   ├── localize.ts             # Mongoose { en, ar } helper & recursive response localizer
│   │   │   ├── sanitizeData.ts         # User response sanitizer (sanitizeUser)
│   │   │   ├── sendEmail.ts            # Nodemailer SMTP helper
│   │   │   └── uploads.ts              # Local & Vercel (/tmp) upload paths + base URL helper
│   │   └── validations/
│   │       └── common.schema.ts        # Shared Zod rules (Mongo ID, hex, phone, localizedTextSchema)
│   ├── scripts/
│   │   ├── migrations/
│   │   │   └── migrateLocalized.ts     # Idempotent migration for legacy string fields -> { en, ar }
│   │   └── seed/                       # Database seeding scripts & sample JSON data
│   └── uploads/                        # Local uploaded images (brands, categories, products, users)
├── E-Commerce-API.postman_collection.json  # Complete Postman collection (20 folders, 102 requests)
├── vercel.json                         # Vercel Express framework configuration
├── tsconfig.json
├── .eslintrc.json
├── .prettierrc
├── .env.example
└── package.json
```

---

## Getting Started

### Prerequisites
- **Node.js** `>= 20.19.0`
- **MongoDB** (local instance or MongoDB Atlas)
- **Stripe Account** (for card checkout & webhooks)
- **SMTP Credentials** (e.g., Gmail App Password for password reset emails)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/WalidElsergany74/E-commerce-api-Nodejs.git
cd E-commerce-api-Nodejs

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
# Fill in your values in .env

# 4. Run in development mode (hot-reload)
npm run dev
```

For a local production build:
```bash
npm run build
npm start
```

---

## Environment Variables

Copy `.env.example` to `.env` and configure the following keys:

| Variable | Required | Description |
| :--- | :---: | :--- |
| `PORT` | No | Local server port (defaults to `8000`) |
| `NODE_ENV` | Yes | `development` or `production` |
| `BASE_URL` | Recommended | Public base URL used to build image URLs (falls back to `https://$VERCEL_URL` on Vercel) |
| `DB_URL` | Yes | MongoDB connection string (`mongodb+srv://...`) |
| `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Optional | Reference placeholders used in constructing `DB_URL` |
| `JWT_SECRET_KEY` | Yes | Secret key used to sign and verify JWT tokens |
| `JWT_EXPIRE_IN` | Yes | JWT expiration duration (e.g., `90d`) |
| `EMAIL_HOST` | For reset | SMTP host (e.g., `smtp.gmail.com`) |
| `EMAIL_PORT` | For reset | SMTP port (`465` for SSL/TLS, `587` for STARTTLS) |
| `EMAIL_USER` | For reset | SMTP sender email address |
| `EMAIL_PASSWORD` | For reset | SMTP password / App Password |
| `STRIPE_SECRET_KEY` | For card pay | Stripe secret API key (`sk_test_...` / `sk_live_...`) |
| `STRIPE_WEBHOOK_SECRET_KEY` | For webhook | Stripe webhook signing secret (`whsec_...`) — `STRIPE_WEBHOOK_SECRET` is also supported |
| `CSRF_SECRET` | Optional | Secret key for HMAC-signing Anti-CSRF tokens (falls back to `JWT_SECRET_KEY` if omitted) |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PHONE`, `ADMIN_PASSWORD` | Optional | Admin credentials for seeding scripts |

---

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start development server with hot-reload (`tsx watch src/server.ts`) |
| `npm run build` | Compile TypeScript (`src/`) into JavaScript (`dist/`) |
| `npm start` | Run the compiled production build (`node dist/server.js`) |
| `npm run typecheck` | Run strict TypeScript type checking without emitting files |
| `npm run lint` | Run ESLint across `src/**/*.ts` |
| `npm run lint:fix` | Automatically fix ESLint/Prettier issues |
| `npm run format` | Format all TypeScript source files with Prettier |
| `npm run seed:import` | Import sample products into MongoDB |
| `npm run seed:destroy` | Remove seeded products from MongoDB |
| `npm run seed:clothing` | Import full clothing catalog seed data |
| `npm run seed:clothing:reset` | Reset and re-seed clothing catalog data |
| `npm run migrate:i18n` | Migrate legacy string catalog fields in MongoDB to `{ en, ar }` & drop legacy `name_1` indexes |

---

## Localization (i18n — `ar` & `en`)

The API supports both **Arabic (`ar`, default)** and **English (`en`)** powered by `i18n` (`src/config/i18n.ts`, `locales/ar.json`, `locales/en.json`):

### Selecting the Response Language
- **Header (recommended):** `Accept-Language: ar` or `Accept-Language: en` (also supports `ar-EG`, `en-US`, etc.)
- **Query parameter:** `?lang=ar` or `?lang=en` (`lang` is automatically excluded from MongoDB filters)
- **Default:** `ar` (Arabic) when no language header/param is sent
- **Admin Raw Mode (`?lang=all`):** Returns full `{ en, ar }` objects (including populated relations) for pre-filling Admin Dashboard edit forms

### Bilingual Catalog Fields
| Module | Localized Fields | Unique Index |
| :--- | :--- | :--- |
| **Categories** | `name: { en, ar }` | `name.en`, `name.ar` |
| **SubCategories** | `name: { en, ar }` | `name.en`, `name.ar` |
| **Brands** | `name: { en, ar }` | `name.en`, `name.ar` |
| **Colors** | `name: { en, ar }` | `name.en`, `name.ar` |
| **Products** | `title: { en, ar }`, `description: { en, ar }` | — (`slug` from `en`) |

> `Sizes` remain universal single strings (e.g., `S`, `M`, `L`, `XL`, `42`). All slugs are generated automatically from `en`.

### Example Admin Payloads
**JSON (`POST /api/v1/colors`):**
```json
{
  "name": { "en": "Navy Blue", "ar": "كحلي" },
  "hexCode": "#001F3F"
}
```

**JSON (`POST /api/v1/products`):**
```json
{
  "title": { "en": "Classic Polo Shirt", "ar": "تيشيرت بولو كلاسيك" },
  "description": {
    "en": "100% cotton breathable polo shirt.",
    "ar": "تيشيرت بولو قطن 100% مريح."
  }
}
```

**`multipart/form-data` (when uploading images for Categories, Brands, or Products):**
- Send bracket keys: `name[en]=Electronics` and `name[ar]=إلكترونيات`
- **Or** a JSON string field: `name={"en":"Electronics","ar":"إلكترونيات"}`

### Search, Sorting & Legacy Data
- **`?keyword=...`** searches **both** `en` and `ar` simultaneously (`title.en`, `title.ar`, `description.en`, `description.ar` on Products; `name.en`, `name.ar`, `slug` on Categories, SubCategories, Brands, and Colors).
- **`?sort=name` / `?sort=title`** automatically sorts by the active request locale (`name.ar` or `name.en`).
- Run `npm run migrate:i18n` once to safely migrate any existing plain-string documents in MongoDB to `{ en, ar }`, drop legacy `name_1` indexes, and sync the new `.en`/`.ar` unique indexes (idempotent).

---

## Security Architecture

Incoming requests pass through the following ordered pipeline in `src/app.ts`:

1. **`trust proxy` (`1`)** — Ensures accurate `req.protocol` (`https`) and client `req.ip` behind Vercel/reverse proxies.
2. **CORS (`origin: true, credentials: true`)** — Allows cross-origin access while supporting `HttpOnly` CSRF cookies and credentials.
3. **Compression (`compression`)** — Compresses responses with Gzip.
4. **Stripe Webhook (`POST /webhook`)** — Mounted **before** `express.json()` using `express.raw({ type: 'application/json' })` to preserve the raw buffer required for Stripe signature verification.
5. **JSON Body Parser (`limit: '50kb'`) & `cookie-parser`** — Rejects oversized JSON payloads with `413 Payload Too Large`.
6. **Express 5 `req.query` Materialization** — Converts Express 5's re-parsing `req.query` getter into a writable property so security middlewares persist mutations.
7. **NoSQL Injection Protection (`express-mongo-sanitize`)** — Removes object keys starting with `$` or containing `.`.
8. **XSS Protection (`xss`)** — Sanitizes all string values across `req.body`, `req.query`, and `req.params` (excluding password keys).
9. **HTTP Parameter Pollution (`hpp`)** — Collapses duplicate non-whitelisted query params (e.g., `?sort=price&sort=-sold`) to the last value, while whitelisting `price`, `sold`, `stock`, `ratingsAvg`, `ratingCount`, `colors`, `sizes`, and `subcategory`.
10. **Rate Limiting (`express-rate-limit`)**:
    - `apiLimiter`: **300 requests / 15 minutes** per IP on `/api`.
    - `authLimiter`: **20 requests / 15 minutes** per IP on `/api/v1/auth/{signup,login,forgotpassword,verifyResetPassword,resetPassword}`.
11. **Anti-CSRF (`csrfProtection`)** — Enforced on `/api` for **state-changing methods only** (`POST`, `PUT`, `PATCH`, `DELETE`):
    - Call `GET /api/v1/csrf-token` with credentials enabled (`withCredentials: true` / `credentials: 'include'`).
    - The API sets an `HttpOnly` signed `csrf_token` cookie and returns `{ status: "success", csrfToken }`.
    - Send `x-csrf-token: <csrfToken>` (or `x-xsrf-token`) on every `POST`, `PUT`, `PATCH`, or `DELETE` request.
    - When calling `POST`/`PUT`/`PATCH`/`DELETE` from server-side code (e.g., NextAuth `authorize()` or Server Actions), first call `GET /api/v1/csrf-token` and forward both the `Cookie: csrf_token=...` and `x-csrf-token` headers.

---

## API Endpoints Reference

> **Note:** All `POST`, `PUT`, `PATCH`, and `DELETE` requests under `/api/v1/*` require the `x-csrf-token` header + matching `csrf_token` cookie. All `DELETE` routes handled by `handlersFactory` return `200 OK` with a JSON confirmation message.

### Health & Security
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | API health check |
| `GET` | `/api/v1/csrf-token` | Public | Issue signed Anti-CSRF token + `HttpOnly` cookie |

### Authentication (`/api/v1/auth`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/signup` | Public (`authLimiter`) | Register a new user; returns sanitized user + JWT |
| `POST` | `/api/v1/auth/login` | Public (`authLimiter`) | Authenticate user; returns sanitized user + JWT |
| `POST` | `/api/v1/auth/logout` | Authenticated | Invalidate current user's JWT tokens (`logoutAt`) |
| `POST` | `/api/v1/auth/forgotpassword` | Public (`authLimiter`) | Email a 6-digit hashed password reset code |
| `POST` | `/api/v1/auth/verifyResetPassword` | Public (`authLimiter`) | Verify the 6-digit password reset code |
| `POST` | `/api/v1/auth/resetPassword` | Public (`authLimiter`) | Set a new password after reset code verification |

### User Profile & Management (`/api/v1/users`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/users/me` | Authenticated | Get logged-in user's profile |
| `PUT` | `/api/v1/users/me` | Authenticated | Update profile (supports `profileImage` upload) |
| `PUT` | `/api/v1/users/changepassword/me` | Authenticated | Change own password and return fresh JWT |
| `DELETE` | `/api/v1/users/me` | Authenticated | Soft-delete / deactivate own account |
| `GET` | `/api/v1/users` | Admin, Manager | List all users (paginated) |
| `GET` | `/api/v1/users/:id` | Admin, Manager | Get single user by ID |
| `POST` | `/api/v1/users` | Admin | Create user (supports `profileImage` upload) |
| `PUT` | `/api/v1/users/:id` | Admin | Update user / reactivate account |
| `PUT` | `/api/v1/users/changepassword/:id` | Admin | Change a user's password |
| `POST` | `/api/v1/users/logout/:id` | Admin | Force logout a user |
| `DELETE` | `/api/v1/users/:id` | Admin | Permanently delete a user |

### Catalog Resources
| Resource | Methods & Endpoints | Read Access | Write Access | Image Upload |
| :--- | :--- | :--- | :--- | :--- |
| **Categories** | `GET/POST /api/v1/categories`, `GET/PUT/DELETE /api/v1/categories/:id` | Public | Admin, Manager | `image` (600×600) |
| **SubCategories (Direct)** | `GET/POST /api/v1/subcategories`, `GET/PUT/DELETE /api/v1/subcategories/:id` | Public | Admin, Manager | — |
| **SubCategories (Nested)** | `GET/POST /api/v1/categories/:categoryId/subcategories`, `GET/PUT/DELETE .../:id` | Public | Admin, Manager | — |
| **Brands** | `GET/POST /api/v1/brands`, `GET/PUT/DELETE /api/v1/brands/:id` | Public | Admin, Manager | `image` (600×600) |
| **Colors** | `GET/POST /api/v1/colors`, `GET/PUT/DELETE /api/v1/colors/:id` | Public | Admin, Manager | — |
| **Sizes** | `GET/POST /api/v1/sizes`, `GET/PUT/DELETE /api/v1/sizes/:id` | Public | Admin, Manager | — |
| **Products** | `GET/POST /api/v1/products`, `GET/PUT/DELETE /api/v1/products/:id` | Public | Admin, Manager (`DELETE`: Admin) | `imageCover` (1) + `images` (max 5), 2000×1400 |

### Reviews (Direct & Nested)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/reviews` | Public | List all reviews |
| `GET` | `/api/v1/reviews/:id` | Public | Get single review |
| `POST` | `/api/v1/reviews` | Authenticated | Create a review |
| `PUT` | `/api/v1/reviews/:id` | Authenticated (Owner) | Update a review |
| `DELETE` | `/api/v1/reviews/:id` | Authenticated | Delete a review |
| `GET/POST/PUT/DELETE` | `/api/v1/products/:productId/reviews(/:id)` | Same as above | Nested reviews scoped to `:productId` |

### Wishlist, Addresses & Coupons
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/wishlist` | User | Get logged-in user's wishlist |
| `POST` | `/api/v1/wishlist/:productId` | User | Toggle product in wishlist (add/remove) |
| `DELETE` | `/api/v1/wishlist` | User | Clear wishlist |
| `GET/POST/DELETE` | `/api/v1/addresses` | User | List all / add / clear saved addresses |
| `GET/DELETE` | `/api/v1/addresses/:addressId` | User | Get single / remove address |
| `GET/POST` | `/api/v1/coupons` | Admin, Manager | List all / create coupon |
| `GET/PUT/DELETE` | `/api/v1/coupons/:id` | Admin, Manager | Get single / update / delete coupon |

### Shopping Cart (`/api/v1/cart`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/cart` | User | Get populated cart with totals |
| `GET` | `/api/v1/cart/count` | User | Lightweight cart item/quantity count for navbar badge |
| `POST` | `/api/v1/cart` | User | Add product (`product`, `color`, `size`, `quantity`) with stock check |
| `PUT` | `/api/v1/cart/apply-coupon` | User | Apply discount coupon to cart |
| `PUT` | `/api/v1/cart/:cartItemId` | User | Update cart item quantity |
| `DELETE` | `/api/v1/cart/:cartItemId` | User | Remove item from cart |
| `DELETE` | `/api/v1/cart` | User | Clear entire cart |

### Orders & Stripe (`/api/v1/orders` & `/webhook`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/orders` | User | Create cash order from cart (decrements stock & clears cart) |
| `POST` | `/api/v1/orders/checkout` | User | Create Stripe Checkout session (EGP) |
| `GET` | `/api/v1/orders` | User (own) / Admin, Manager (all) | List orders with populated user & products |
| `GET` | `/api/v1/orders/:id` | User (own) / Admin, Manager (all) | Get single order |
| `PUT` | `/api/v1/orders/:id/paid` | Admin, Manager | Mark order as paid (`isPaid: true`, `paidAt`) |
| `PUT` | `/api/v1/orders/:id/delivered` | Admin, Manager | Mark order as delivered (`isDelivered: true`, `deliveredAt`) |
| `POST` | `/webhook` | Stripe (`stripe-signature`) | Handles `checkout.session.completed` to create paid card order |

---

## Query Engine (`APIFeatures`)

All list `GET` endpoints share `APIFeatures` supporting:

- **Pagination:** `?page=1&limit=10` (default `limit=5`, max `limit=100`)
- **Filtering & Range Operators:** `?price[gte]=50&price[lte]=1500&ratingsAvg[gte]=4&stock[gt]=0`
- **Multi-value Whitelisted Filters:** `?colors=<id1>&colors=<id2>&sizes=<id1>`
- **Sorting:** `?sort=-sold,price` (default `-createdAt`, prefix `-` for descending)
- **Field Limiting:** `?fields=title,price,priceAfterDiscount,imageCover,ratingsAvg`
- **Keyword Search:** `?keyword=iphone` (searches `title`/`description` for Products, `name`/`slug` for other resources; regex-escaped)

### Example Combined Request
```http
GET /api/v1/products?category=<id>&price[gte]=100&price[lte]=2000&keyword=shirt&sort=-ratingsAvg,price&fields=title,price,imageCover&page=1&limit=12
```

### Standard Paginated Response
```json
{
  "status": "success",
  "results": 5,
  "data": [ "..." ],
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

---

## Image Upload & Processing

- Uses **Multer memory storage** (`multipart/form-data`), restricted to `image/*` MIME types and **`5MB` max per file**.
- Processed with **Sharp** (resized & converted to quality-95 JPEG) and named uniquely using Node's built-in `crypto.randomUUID()`.
- Model post-hooks (`init` & `save`) automatically prepend `BASE_URL` (or `https://$VERCEL_URL`) unless the stored image is already an external `http(s)` URL.

---

## Payments & Stripe Webhooks

### Request Body for `POST /api/v1/orders` & `POST /api/v1/orders/checkout`
```json
{
  "shippingAddress": {
    "details": "15 Tahrir Street, Apt 4",
    "phone": "01012345678",
    "city": "Cairo",
    "postalCode": "11511"
  }
}
```
> `phone` validates Egyptian and Saudi mobile formats; `postalCode` is optional.

### Stripe Webhook Setup
1. Open **Stripe Dashboard → Developers (Workbench) → Webhooks → Add destination / endpoint**.
2. Select event **`checkout.session.completed`**.
3. Set Endpoint URL to: `https://<your-domain>/webhook`.
4. Copy the Signing Secret (`whsec_...`) into `STRIPE_WEBHOOK_SECRET_KEY` in `.env` and Vercel Environment Variables.
5. Stripe is lazily initialized (`getStripe()`), so non-Stripe routes stay operational even if `STRIPE_SECRET_KEY` is not yet configured.

---

## Error Handling

Centralized in `src/shared/middlewares/error.middleware.ts` (`development` includes full error & stack trace; `production` returns clean messages only):

| Status | Cause | Example Response |
| :---: | :--- | :--- |
| **`400`** | Invalid Mongo ID (`CastError`), duplicate unique field (`11000`), bad business state | `{ "status": "fail", "message": "Duplicate value for name: \"Red\"..." }` |
| **`401`** | Missing, invalid, or expired JWT / logged out / password changed | `{ "status": "fail", "message": "Invalid token. Please log in again!" }` |
| **`403`** | Insufficient role, deactivated account, or missing/invalid CSRF token | `{ "status": "fail", "message": "Invalid or missing CSRF token" }` |
| **`404`** | Resource ID or route not found | `{ "status": "fail", "message": "Can't find this URL: /api/v1/..." }` |
| **`413`** | JSON body > `50kb` or uploaded image > `5MB` | `{ "status": "fail", "message": "Request payload is too large (max 50kb)" }` |
| **`422`** | Zod validation failure | `{ "status": "fail", "message": "Validation failed", "errors": [{ "path": "...", "message": "..." }] }` |
| **`429`** | Rate limit exceeded | `{ "status": "fail", "message": "Too many requests from this IP..." }` |
| **`500`** | Unexpected server error | `{ "status": "error", "message": "..." }` |

---

## Postman Collection

Import **`E-Commerce-API.postman_collection.json`** into Postman (20 folders, 102 requests):

- **Single Host & Language Toggle:** Switch `hostUrl` between `https://e-commerce-api-nodejs-three.vercel.app` and `http://localhost:8000`, and switch `lang` between `ar` (default) and `en` — the collection Pre-request Script automatically injects `Accept-Language: {{lang}}` across all requests.
- **Bilingual Catalog Bodies & Admin Raw Mode:** `Categories` & `Brands` (`formdata`) use `name[en]` / `name[ar]`; `SubCategories`, `Colors`, and `Products` use `{ en, ar }` JSON objects; includes `GET /products/{{productId}}?lang=all` for Admin edit forms.
- **Automatic Anti-CSRF:** A collection-level **Pre-request Script** automatically calls `GET /api/v1/csrf-token`, caches `csrfToken` & `csrfCookie` per host, and attaches `x-csrf-token` + `Cookie` headers to all `POST`, `PUT`, `PATCH`, and `DELETE` requests (skipping `/webhook` and the intentional `Without CSRF` 403 test).
- **Auto-Saved Variables:** Test scripts automatically store `token`, `orderId`, `cartItemId`, and resource IDs.
- **Saved Examples:** Includes success and error example responses (including sanitized `Sign Up` & `Login` outputs, NoSQL injection, XSS, HPP, CSRF 403, and 413 payload limit tests).

---

## Deploying to Vercel

This repository is pre-configured for **Vercel Serverless Functions** using Vercel's official Express framework preset:

1. Push the repository to GitHub and import it in **Vercel Dashboard**.
2. Keep **Root Directory** as `./`, **Application Preset** as `Express`, and leave Build/Output overrides on default (`vercel.json` specifies `"framework": "express"`).
3. Add the required [Environment Variables](#environment-variables) in **Project Settings → Environment Variables** (including `NODE_ENV=production` and `BASE_URL`).
4. Allow **`0.0.0.0/0`** in **MongoDB Atlas → Network Access** so Vercel's dynamic IPs can connect.
5. Click **Deploy**.

> **Important Production Notes for Vercel:**
> - **Ephemeral Uploads:** Vercel's deployment filesystem is read-only. This API automatically writes uploads to `/tmp/uploads` on Vercel to prevent `EROFS` errors, but `/tmp` is cleared across cold starts. For permanent media storage in production, integrate **Cloudinary**, **Vercel Blob**, or **AWS S3**.
> - **Payload Cap:** Vercel enforces a hard **4.5 MB** total request payload limit across all fields and images combined in a single Serverless Function invocation.

---

## Author & License

- **Author:** Walid Elsergany
- **License:** ISC
