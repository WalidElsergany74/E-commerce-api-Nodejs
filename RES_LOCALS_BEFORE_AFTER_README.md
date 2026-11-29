# شرح `res.locals.filterObject` — قبل وبعد (JavaScript vs TypeScript)

ملف مرجعي سريع يوضح الفرق بين تمرير البيانات بين الـ Middlewares **قبل** (`req.filterObject` في JavaScript) و **بعد** (`res.locals.filterObject` في Express + TypeScript)، مع تتبّع كامل لرحلة الطلب خطوة بخطوة.

---

## 1. إيه هي `res.locals` ببساطة؟

تخيّل إن كل **Request** بيدخل السيرفر، Express بيسلّمه **"شنطة مؤقتة فاضية"** اسمها **`res.locals`**:
- بتبدأ فاضية `{}` أول ما الطلب يدخل السيرفر.
- أي Middleware يقدر يحط فيها معلومة، والـ Middleware أو Controller اللي بعده يفتحها ويقرأها.
- أول ما السيرفر يرد على العميل، الشنطة بتتمسح تلقائياً (فبيانات كل مستخدم معزولة تماماً عن غيره).

---

## 2. مقارنة سريعة: قبل vs بعد

| المقارنة | ❌ قبل (JavaScript — `req.filterObject`) | ✅ بعد (Express + TypeScript — `res.locals.filterObject`) |
| :--- | :--- | :--- |
| **مكان التخزين** | بنلزق خاصية جديدة على كائن `req` نفسه | بنحطها في الشنطة الرسمية بتاعة Express (`res.locals`) |
| **رأي Express الرسمي** | تعديل غير قياسي على `req` | **التوصية الرسمية في Express Docs** لتمرير بيانات بين الـ Middlewares |
| **في TypeScript** | بيضرب Error: `Property 'filterObject' does not exist on type 'Request'` | آمن 100% ومُعرّف بوضوح في `src/types/express.d.ts` |
| **النتيجة للمستخدم (API)** | نفس النتيجة بالظبط | نفس النتيجة بالظبط — بس بكود أنضف و Type-safe |

---

## 3. الكود قبل وبعد (ملف بملف)

### الملف 1: `subCategoryController` (المحطة الأولى — تجهيز الفلتر)

#### ❌ قبل (JavaScript — `controllers/subCategoryController.js`)
```js
exports.subCategoryFilterObj = (req, res, next) => {
  let filterObject = {};
  if (req.params.categoryId) {
    filterObject = { category: req.params.categoryId };
  }
  req.filterObject = filterObject; // كنا بنلزقها على req
  next();
};
```

#### ✅ بعد (TypeScript — `src/controllers/subCategoryController.ts`)
```ts
export const subCategoryFilterObj = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // بنحط الفلتر في شنطة Express الرسمية (res.locals)
  res.locals.filterObject = req.params.categoryId
    ? { category: req.params.categoryId }
    : {};
  next();
};
```

---

### الملف 2: `handlersFactory` — دالة `getAll` (المحطة التانية — قراءة الفلتر)

#### ❌ قبل (JavaScript — `controllers/handlersFactory.js`)
```js
exports.getAll = (Model, modelName = '', populateOpt = null) =>
  asyncHandler(async (req, res) => {
    const filter = req.filterObject || {}; // كنا بنقرأها من req

    const apiFeature = new APIFeatures(Model.find(filter), req.query)
      .filter()
      .search(modelName);
    ...
  });
```

#### ✅ بعد (TypeScript — `src/controllers/handlersFactory.ts`)
```ts
export const getAll = <DocType>(
  model: Model<DocType>,
  modelName = '',
  populateOpt?: PopulateOptions | PopulateOptions[]
) => {
  return async (req: Request, res: Response) => {
    const filter = res.locals.filterObject || {}; // بنفتح الشنطة ونقرأها من res.locals

    const apiFeature = new APIFeatures(model.find(filter), req.query)
      .filter()
      .search(modelName);
    ...
  };
};
```

---

### الملف 3 (الإضافة الجديدة في TypeScript): `src/types/express.d.ts`

عشان TypeScript يعرف إن الشنطة `res.locals` ممكن يبقى جواها خاصية اسمها `filterObject` (وما يطلعش خط أحمر):

```ts
declare global {
  namespace Express {
    interface Locals {
      filterObject?: Record<string, any>;
    }
  }
}

export {};
```

- **إيه اللي هيحصل لو شيلت الملف ده؟** TypeScript هيشتكي في `subCategoryController.ts` و `handlersFactory.ts` ويقولك: *"أنا ما أعرفش إيه `filterObject` دي على `res.locals`!"*.

---

## 4. تتبّع رحلة الطلب خطوة بخطوة (حالتين حقيقيتين)

في `src/routes/subCategoryRoutes.ts`:
```ts
router
  .route('/')
  .get(
    subCategoryController.subCategoryFilterObj, // المحطة 1
    subCategoryController.getSubCategories      // المحطة 2 (بتنادي factory.getAll)
  );
```

### الحالة 1: طلب على Nested Route
```http
GET /api/v1/categories/65f1a2b3c4d5e6f7a8b9c0d1/subcategories
```

| المحطة | إيه اللي بيحصل؟ | قيمة `res.locals.filterObject` |
| :--- | :--- | :--- |
| **بداية الطلب** | Express ينشئ `res.locals = {}` فاضية | `undefined` |
| **المحطة 1** (`subCategoryFilterObj`) | يلاقي `req.params.categoryId` موجود ← يحطه في الشنطة وينادي `next()` | `{ category: '65f1a2b3c4d5e6f7a8b9c0d1' }` |
| **المحطة 2** (`handlersFactory.getAll`) | يفتح الشنطة وياخد `filter` ← ينفّذ `SubCategory.find({ category: '65f1a2...' })` | `{ category: '65f1a2b3c4d5e6f7a8b9c0d1' }` |
| **إرسال الرد** | السيرفر يرجّع الـ JSON وتمسح الشنطة تلقائياً | *(اتمسحت مع نهاية الطلب)* |

### الحالة 2: طلب على المسار المباشر
```http
GET /api/v1/subcategories
```

| المحطة | إيه اللي بيحصل؟ | قيمة `res.locals.filterObject` |
| :--- | :--- | :--- |
| **بداية الطلب** | Express ينشئ `res.locals = {}` فاضية | `undefined` |
| **المحطة 1** (`subCategoryFilterObj`) | يلاقي `req.params.categoryId` مش موجود ← يحط `{}` وينادي `next()` | `{}` |
| **المحطة 2** (`handlersFactory.getAll`) | يقرأ `filter = {}` ← ينفّذ `SubCategory.find({})` (يرجّع كل التصنيفات الفرعية) | `{}` |

---

## 5. Bonus: إزاي هتستخدم نفس الشنطة قدام في الـ Auth (JWT)؟

لما تبدأ تعمل **تسجيل الدخول (Auth)** في باقي الكورس، هتلاقي نفس الفكرة بالظبط:

1. تزوّد سطر واحد بس في `src/types/express.d.ts`:
   ```ts
   interface Locals {
     filterObject?: Record<string, any>;
     user?: IUser; // المستخدم المسجّل دخول
   }
   ```
2. في `protect` Middleware (يتأكد من الـ JWT Token):
   ```ts
   res.locals.user = currentUser;
   next();
   ```
3. في أي Controller بعده (مثلاً `getLoggedUserData` أو `createOrder`):
   ```ts
   const currentUser = res.locals.user;
   ```
نفس الشنطة، نفس الفكرة، نظيفة و Type-safe 100%!
