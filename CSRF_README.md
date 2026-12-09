# دليل الحماية من CSRF (Anti-CSRF Guide) — Backend + Next.js & NextAuth

دليل شامل يشرح فكرة الـ **CSRF** ببساطة، وما تم تطبيقه في الـ Backend (Express + TypeScript + Vercel)، وكيفية ربطه بالكامل مع الـ Frontend باستخدام **Next.js App Router + NextAuth + Axios / Server Fetcher**، بالإضافة لطريقة الاختبار في **Postman**.

---

## 1. ما هو هجوم الـ CSRF؟ (الفكرة العامة بمثال بسيط)

**CSRF** هي اختصار لـ **Cross-Site Request Forgery** (تزوير الطلبات عبر المواقع).

### مثال يوضّح الهجوم:
1. المستخدم عامل تسجيل دخول في موقعك (`myshop.com`) والمتصفح حافظ الـ Cookies الخاصة به.
2. المستخدم فتح موقع تاني مشبوه (`evil.com`) في Tab تاني.
3. الموقع المشبوه بيبعت طلب مخفي في الخلفية لـ API موقعك:
   ```html
   <form action="https://api.myshop.com/api/v1/orders" method="POST"> ... </form>
   ```
4. المتصفح **تلقائياً** بيبعت الكوكيز الخاصة بـ `api.myshop.com` مع الطلب ده!
5. السيرفر لو مش محمي، هيفتكر إن المستخدم نفسه هو اللي بعت الطلب وهينفّذه.

### إزاي الـ Anti-CSRF Token بيمنع الهجوم ده؟
السيرفر بيطلب دليل إضافي (**CSRF Token**) يتبعت جوه **Header** (`x-csrf-token`) مش بس في الكوكي:
- المتصفح بيبعت الكوكي تلقائياً، **لكنه مستحيل يبعت الـ Header المخصص من موقع تاني**، والموقع المشبوه (`evil.com`) **ما يقدرش يقرأ رد الـ API ولا يقرأ الكوكي** بسبب سياسة الـ Same-Origin Policy.
- بالتالي أي طلب تعديل بدون `x-csrf-token` مطابق للكوكي بيترفض فوراً بكود **`403 Forbidden`**.

### ليه بنطبّقه على الطلبات اللي بتغيّر الـ State فقط؟
- **الطلبات الآمنة (Read-Only):** `GET`, `HEAD`, `OPTIONS` — دي بتقرأ بيانات فقط ومش بتعدّل حاجة في قاعدة البيانات، فمش محتاجة CSRF Token.
- **الطلبات اللي بتغيّر الـ State (State-Changing):** `POST`, `PUT`, `PATCH`, `DELETE` — دي اللي بتنشئ أو تعدّل أو تحذف بيانات (أوردر، سلة، منتج، مستخدم، إلخ)، ودي اللي بيتم حمايتها بالـ CSRF Token.
- **مسار Stripe Webhook (`POST /webhook`):** مستثنى من الـ CSRF لأنه طلب Server-to-Server جاي من سيرفرات Stripe ومحمّي بتوقيع `stripe-signature`.

---

## 2. إيه اللي اتعمل في الـ Backend؟

استخدمنا نمط **Signed Double-Submit Cookie** (النمط الحديث الموصى به من OWASP كبديل آمن لمكتبة `csurf` المتوقّفة):
- **Stateless بالكامل:** لا يحتاج Sessions في الذاكرة ولا Redis، فبيشتغل 100% على **Vercel Serverless Functions**.
- **موقّع بـ HMAC-SHA256:** التوكن بيتكون من `<randomHex>.<hmacSignature>` — حتى لو مهاجم حاول يزرع كوكي مزوّرة، مش هيقدر يزوّر التوقيع بدون مفتاح السيرفر.
- **مقارنة آمنة ضد Timing Attacks:** باستخدام `crypto.timingSafeEqual`.

### مسار الطلب (Flow):

```text
1. Client  ── GET /api/v1/csrf-token ──────────────────────────────► Backend
           ◄── 200 OK { csrfToken: "<raw>.<sig>" }
               + Set-Cookie: csrf_token=<raw>.<sig>; HttpOnly

2. Client  ── POST /api/v1/cart (أو PUT / PATCH / DELETE) ─────────► Backend
               Cookie: csrf_token=<raw>.<sig>   (يتبعت تلقائياً)
               x-csrf-token: <raw>.<sig>        (يتبعت من الكود في Header)
               Authorization: Bearer <JWT>

3. Backend يتحقق:
   ├─ هل الـ Method هي GET / HEAD / OPTIONS؟ ──► عدّي مباشرة
   ├─ هل الكوكي csrf_token موجودة؟
   ├─ هل هيدر x-csrf-token موجود ومطابق للكوكي؟
   └─ هل توقيع HMAC سليم؟
       ├─ ✅ كله تمام ──► نفّذ الطلب
       └─ ❌ غلط/ناقص ──► 403 { status: "fail", message: "Invalid or missing CSRF token" }
```

### الملفات اللي اتعدلت في الـ Backend:
| الملف | الوظيفة |
| :--- | :--- |
| `src/shared/middlewares/csrf.middleware.ts` | توليد وتوقيع التوكن (`getCsrfToken`) والتحقق منه على الطلبات المعدّلة فقط (`csrfProtection`). |
| `src/app.ts` | إضافة `cookieParser()`، وتحديث CORS لـ `{ origin: true, credentials: true }`، وتسجيل `GET /api/v1/csrf-token` وتطبيق `csrfProtection` على `/api`. |
| `.env.example` | إضافة `CSRF_SECRET` (اختياري — لو مش مضاف في `.env` أو Vercel بيستخدم `JWT_SECRET_KEY` تلقائياً). |

---

## 3. كود الـ Frontend (Next.js App Router + NextAuth)

بما إن مشروعك بيستخدم **Next.js + NextAuth**، عندك **مكانين** بيتكلموا مع الـ Express API، وكل واحد له طريقته:

1. **من المتصفح (Client Components عبر Axios):** المتصفح بيحفظ ويبعت الكوكي أوتوماتيك لما تفعّل `withCredentials: true`.
2. **من السيرفر (NextAuth `authorize` وServer Actions):** سيرفر Next.js ما فيهوش Cookie Jar زي المتصفح، فبنعمل دالة صغيرة تجيب التوكن والكوكي وتمررهم مع الطلب.

---

### أولاً: في المتصفح — إعداد Axios (`src/lib/axios.ts`)

```ts
import axios, { type InternalAxiosRequestConfig } from 'axios';
import { getSession } from 'next-auth/react';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL!; // مثال: https://e-commerce-api-nodejs-three.vercel.app/api/v1

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // مهم جداً عشان المتصفح يحفظ ويبعت كوكي csrf_token
  headers: {
    'Content-Type': 'application/json'
  }
});

const STATE_CHANGING_METHODS = new Set(['post', 'put', 'patch', 'delete']);

let cachedCsrfToken: string | null = null;
let csrfPromise: Promise<string> | null = null;

async function getCsrfToken(forceRefresh = false): Promise<string> {
  if (cachedCsrfToken && !forceRefresh) {
    return cachedCsrfToken;
  }

  if (!csrfPromise || forceRefresh) {
    csrfPromise = axios
      .get<{ status: string; csrfToken: string }>(`${API_BASE_URL}/csrf-token`, {
        withCredentials: true
      })
      .then((res) => {
        cachedCsrfToken = res.data.csrfToken;
        return cachedCsrfToken;
      })
      .finally(() => {
        csrfPromise = null;
      });
  }

  return csrfPromise;
}

// 1. Request Interceptor: يضيف JWT Token + يضيف x-csrf-token على طلبات التعديل فقط
api.interceptors.request.use(async (config: InternalAxiosRequestConfig) => {
  // أضف توكن NextAuth (JWT) لو موجود
  const session = await getSession();
  const accessToken = (session as { accessToken?: string } | null)?.accessToken;
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }

  // أضف x-csrf-token فقط للطلبات اللي بتغيّر الـ State (POST, PUT, PATCH, DELETE)
  const method = config.method?.toLowerCase() ?? 'get';
  if (STATE_CHANGING_METHODS.has(method)) {
    const csrfToken = await getCsrfToken();
    config.headers['x-csrf-token'] = csrfToken;
  }

  return config;
});

// 2. Response Interceptor: لو التوكن انتهى أو اتغير (403)، جدده وأعد المحاولة مرة واحدة تلقائياً
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as
      | (InternalAxiosRequestConfig & { _csrfRetried?: boolean })
      | undefined;

    const isCsrfError =
      error.response?.status === 403 &&
      typeof error.response?.data?.message === 'string' &&
      error.response.data.message.toLowerCase().includes('csrf');

    if (isCsrfError && originalRequest && !originalRequest._csrfRetried) {
      originalRequest._csrfRetried = true;
      const freshToken = await getCsrfToken(true);
      originalRequest.headers['x-csrf-token'] = freshToken;
      return api(originalRequest);
    }

    return Promise.reject(error);
  }
);
```

#### مثال الاستخدام في أي Client Service (عادي جداً بدون أي كود زيادة):
```ts
// GET — مش بيبعت x-csrf-token
const { data } = await api.get('/products');

// POST / PUT / DELETE — الـ Interceptor بيجيب ويبعت x-csrf-token تلقائياً
const { data: cart } = await api.post('/cart', {
  productId: '65f1...',
  color: 'Red',
  size: 'L'
});
```

---

### ثانياً: في السيرفر — دالة مساعدة للـ Server Side (`src/lib/server-csrf.ts`)

مستخدمة في **NextAuth `authorize()`** أو أي **Server Action / Route Handler** يبعت `POST` / `PUT` / `PATCH` / `DELETE` للـ Express API:

```ts
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL!;

export interface ServerCsrfData {
  csrfToken: string;
  csrfCookie: string;
}

export async function fetchServerCsrf(): Promise<ServerCsrfData> {
  const res = await fetch(`${API_BASE_URL}/csrf-token`, {
    method: 'GET',
    cache: 'no-store'
  });

  if (!res.ok) {
    throw new Error('Failed to fetch CSRF token from API');
  }

  const setCookieHeader = res.headers.get('set-cookie') ?? '';
  const match = setCookieHeader.match(/csrf_token=([^;]+)/);
  if (!match) {
    throw new Error('CSRF cookie not returned by API');
  }

  const data = (await res.json()) as { csrfToken: string };

  return {
    csrfToken: data.csrfToken,
    csrfCookie: `csrf_token=${match[1]}`
  };
}
```

---

### ثالثاً: ربط NextAuth (`CredentialsProvider` -> `login`)

لما المستخدم يعمل Login عبر NextAuth، دالة `authorize` بتشتغل على **سيرفر Next.js** وبتنادي `POST /api/v1/auth/login`، فلازم تجيب الـ CSRF وتبعته في `Cookie` و`x-csrf-token`:

```ts
import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { fetchServerCsrf } from '@/lib/server-csrf';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL!;

export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        // 1. هات CSRF token + cookie من الـ Express API
        const { csrfToken, csrfCookie } = await fetchServerCsrf();

        // 2. ابعت طلب تسجيل الدخول ومعاه الكوكي والهيدر
        const res = await fetch(`${API_BASE_URL}/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Cookie: csrfCookie,
            'x-csrf-token': csrfToken
          },
          body: JSON.stringify({
            email: credentials.email,
            password: credentials.password
          }),
          cache: 'no-store'
        });

        if (!res.ok) return null;

        const result = await res.json();

        return {
          id: result.data._id,
          name: result.data.name,
          email: result.data.email,
          role: result.data.role,
          accessToken: result.token
        };
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.accessToken = (user as { accessToken?: string }).accessToken;
        token.role = (user as { role?: string }).role;
      }
      return token;
    },
    async session({ session, token }) {
      (session as { accessToken?: string }).accessToken =
        token.accessToken as string | undefined;
      if (session.user) {
        (session.user as { role?: string }).role = token.role as string;
      }
      return session;
    }
  },
  session: { strategy: 'jwt' }
};
```

---

### رابعاً: Server Fetcher / Server Actions في Next.js

- **لطلبات `GET` (في Server Components):** لا تحتاج أي تعديل — بتشتغل مباشرة بدون CSRF.
- **لطلبات التعديل (`POST` / `PUT` / `PATCH` / `DELETE`) من Server Action:**

```ts
import { fetchServerCsrf } from '@/lib/server-csrf';

export async function serverMutate<T>(
  endpoint: string,
  options: {
    method: 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    token?: string;
    body?: unknown;
  }
): Promise<T> {
  const { csrfToken, csrfCookie } = await fetchServerCsrf();

  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/${endpoint}`, {
    method: options.method,
    headers: {
      'Content-Type': 'application/json',
      Cookie: csrfCookie,
      'x-csrf-token': csrfToken,
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {})
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: 'no-store'
  });

  if (!res.ok) {
    throw new Error(`Request failed with status ${res.status}`);
  }

  return res.json() as Promise<T>;
}
```

---

## 4. نصيحة ذهبية للـ Production (حل مشكلة حظر Third-Party Cookies في Safari وChrome)

لو الـ Frontend مرفوع على دومين (مثلاً `https://my-store.vercel.app`) والـ Backend على دومين تاني (`https://e-commerce-api-nodejs-three.vercel.app`)، بعض المتصفحات زي **Safari** أو **Chrome Incognito** ممكن تمنع الـ Third-Party Cookies حتى مع `SameSite=None; Secure`.

**الحل الأفضل في Next.js:** اعمل `rewrite` في `next.config.ts` عشان كل الطلبات تطلع من نفس الدومين (Same-Site):

```ts
// next.config.ts
import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: '/backend/:path*',
        destination: 'https://e-commerce-api-nodejs-three.vercel.app/:path*'
      }
    ];
  }
};

export default nextConfig;
```
وبعدها في الـ Frontend خلّي `NEXT_PUBLIC_API_URL=/backend/api/v1` لطلبات المتصفح — كده الكوكي تبقى **First-Party Cookie** وتشتغل على كل المتصفحات بدون أي مشاكل.

---

## 5. طريقة الاختبار في Postman

### الطريقة اليدوية:
1. اعمل طلب `GET {{baseUrl}}/csrf-token` واضغط **Send** (Postman هيحفظ كوكي `csrf_token` أوتوماتيك في Cookie Jar).
2. انسخ قيمة `csrfToken` من الرد.
3. في أي طلب `POST` / `PUT` / `PATCH` / `DELETE`، ضيف Header:
   - **Key:** `x-csrf-token`
   - **Value:** قيمة التوكن اللي نسختها.

### الطريقة الأوتوماتيك في Postman (مريحة جداً):
في **Collection → Scripts → Post-response** للطلب `GET {{baseUrl}}/csrf-token`، ضيف السطر ده:
```js
const json = pm.response.json();
if (json.csrfToken) {
  pm.collectionVariables.set('csrfToken', json.csrfToken);
}
```
وفي **Collection → Headers** (أو في طلبات `POST`/`PUT`/`DELETE`) حط:
- **Key:** `x-csrf-token`
- **Value:** `{{csrfToken}}`

---

## 6. أشهر الأخطاء وحلولها

| المشكلة | السبب | الحل |
| :--- | :--- | :--- |
| `403 Invalid or missing CSRF token` من المتصفح | نسيت `withCredentials: true` في Axios أو `credentials: 'include'` في Fetch | فعّل `withCredentials: true` في طلب `GET /csrf-token` وفي طلبات التعديل |
| `403` عند Login عبر NextAuth | `authorize()` شغّالة على السيرفر ومبعتتش كوكي `csrf_token` مع الهيدر | استخدم `fetchServerCsrf()` وابعت `Cookie` و`x-csrf-token` معاً |
| خطأ CORS في المتصفح | الـ Backend مش راجع بـ `Access-Control-Allow-Credentials: true` | تم ضبطه بالفعل في `src/app.ts` بـ `{ origin: true, credentials: true }` |
| الكوكي بتختفي في Safari / Incognito | الدومين مختلف (Third-Party Cookie) | استخدم Next.js `rewrites` كما في قسم 4 |
