import { components } from './components';
import { authPaths } from './paths/auth.docs';
import { catalogPaths } from './paths/catalog.docs';
import { commercePaths } from './paths/commerce.docs';
import { type OpenApiDocument, type OpenApiServer } from './types';

const DEFAULT_SERVERS: OpenApiServer[] = [
  {
    url: 'https://e-commerce-api-nodejs-three.vercel.app',
    description: 'Production (Vercel Serverless)'
  },
  {
    url: 'http://localhost:8000',
    description: 'Local Development'
  }
];

const API_DESCRIPTION = [
  'Production-ready **RESTful E-Commerce API** built with **Node.js, Express 5, TypeScript, MongoDB (Mongoose 9), Zod 4, and Stripe**.',
  '',
  '### Highlights',
  '- **Authentication & RBAC:** Stateless JWT (`Authorization: Bearer <token>`), password reset via email OTP, token revocation on logout/password change, and `user` / `manager` / `admin` roles.',
  '- **Bilingual Localization (`ar` & `en`):** Controlled strictly via the `Accept-Language` header (`ar` or `en`, defaulting to `ar` when omitted).',
  '- **Payments:** Cash-on-delivery orders plus **Stripe Checkout** sessions (`EGP`) with raw-body webhook fulfillment (`POST /webhook`).',
  '- **Layered Security:** Rate limiting (`300 req / 15 min` on `/api`, `20 req / 15 min` on auth), NoSQL injection sanitization, recursive XSS sanitization, HPP protection, `50kb` JSON payload cap, and `5MB` image upload limits.',
  '',
  '### Quick Start (`Try it out`)',
  '1. Browse public catalog endpoints immediately (e.g. `GET /api/v1/products?limit=10` with header `Accept-Language: en` or `ar`).',
  '2. Create a regular test account via `POST /api/v1/auth/signup` (or sign in via `POST /api/v1/auth/login`).',
  '3. Click **Authorize** above and paste the returned JWT token (without `Bearer `).',
  '4. *(Admin/Manager routes are restricted and clearly marked in each endpoint summary.)*'
].join('\n');

export const buildOpenApiDocument = (
  currentOrigin?: string
): OpenApiDocument => {
  const servers: OpenApiServer[] = [];

  if (currentOrigin) {
    const isLocal =
      currentOrigin.includes('localhost') ||
      currentOrigin.includes('127.0.0.1');
    servers.push({
      url: currentOrigin,
      description: isLocal ? 'Current Host (Local)' : 'Current Host (Live)'
    });
  }

  for (const server of DEFAULT_SERVERS) {
    if (!servers.some((entry) => entry.url === server.url)) {
      servers.push(server);
    }
  }

  return {
    openapi: '3.0.3',
    info: {
      title: 'E-Commerce REST API',
      version: '1.0.0',
      description: API_DESCRIPTION,
      contact: {
        name: 'Walid Elsergany (LinkedIn)',
        url: 'https://www.linkedin.com/in/walid-elsergany-3937431b7/'
      },
      license: {
        name: 'ISC'
      }
    },
    externalDocs: {
      description: 'GitHub Repository',
      url: 'https://github.com/WalidElsergany74/E-commerce-api-Nodejs'
    },
    servers,
    tags: [
      { name: 'Health', description: 'Service status check' },
      { name: 'Auth', description: 'Registration, login, logout & OTP reset' },
      { name: 'Profile', description: 'Logged-in user account management' },
      { name: 'Users', description: 'Admin & manager user operations' },
      { name: 'Categories', description: 'Localized product categories' },
      {
        name: 'SubCategories',
        description: 'Direct & category-nested subcategories'
      },
      { name: 'Brands', description: 'Localized clothing brands' },
      { name: 'Colors', description: 'Localized colors with hex codes' },
      { name: 'Sizes', description: 'Apparel & footwear sizes' },
      {
        name: 'Products',
        description: 'Catalog filtering, search, galleries & virtual reviews'
      },
      {
        name: 'Reviews',
        description: 'Product ratings & owner-guarded reviews'
      },
      { name: 'Wishlist', description: 'Atomic toggle user wishlist' },
      { name: 'Addresses', description: 'Saved user shipping addresses' },
      { name: 'Coupons', description: 'Discount coupon management' },
      { name: 'Cart', description: 'Shopping cart, counts & coupon pricing' },
      {
        name: 'Orders',
        description: 'Cash orders, Stripe Checkout, webhook & fulfillment'
      }
    ],
    components,
    paths: {
      ...authPaths,
      ...catalogPaths,
      ...commercePaths
    }
  };
};
