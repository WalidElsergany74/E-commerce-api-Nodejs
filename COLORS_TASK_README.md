# Task: بناء Feature الألوان (`Colors`) بالكامل بإيدك

ده تاسك عملي لتطبيق كل اللي اتعلمته في المشروع (Model + Validation + Factory Controller + Routes + Relations + APIFeatures) خطوة بخطوة وبنفس عقلية الشغل الحقيقي.

---

## ليه فكرة `Colors` كـ Endpoint مستقلة مهمة معمارياً؟

حالياً في `models/productModel.js` حقل الألوان مكتوب `colors: [String]`. في الـ E-Commerce الحقيقي ده بيعمل مشكلتين للـ Frontend:
1. **عدم توحيد البيانات:** أدمن يكتب `"Black"`، وأدمن يكتب `"black "`، وأدمن يكتب `"أسود"` ← فالفلتر في الـ Frontend بيبوظ!
2. **غياب الـ Hex Code:** الـ Frontend محتاج كود اللون (مثل `#000000`) عشان يرسم دائرة اللون (Color Swatch) جنب اسمه.

بناء **`/api/v1/colors`** بيحل المشكلتين ويدّيك تطبيق عملي كامل على كل طبقات الباك-إند.

---

## أولاً: فكّر كـ Software Engineer قبل ما تكتب سطر كود

قبل ما تنشئ أي ملف، جاوب لنفسك على الـ 5 أسئلة دول بالترتيب:

1. **إيه شكل البيانات (Data Modeling)؟**
   - الحقول: `name` (اسم اللون)، `slug` (تلقائي)، `hexCode` (كود اللون مثل `#FF0000`).
   - القواعد: `name` و `hexCode` لازم يكونوا `unique`، و `hexCode` لازم يكون بصيغة Hex صحيحة تبدأ بـ `#`.
2. **إيه الـ API Contract (الـ Endpoints)؟**
   - `GET /api/v1/colors` (مع Pagination / Search / Sort / Fields)
   - `GET /api/v1/colors/:id`
   - `POST /api/v1/colors`
   - `PUT /api/v1/colors/:id`
   - `DELETE /api/v1/colors/:id`
3. **إيه الأخطاء اللي ممكن المستخدم يبعتها (Edge Cases & Validation)؟**
   - `name` فاضي أو قصير أو طويل أو مكرر.
   - `hexCode` غلط (مثل `123456` بدون `#` أو `#zzzzzz`) أو مكرر (`#fff` و `#FFF` لازم يتوحدوا).
   - `id` مش MongoId سليم (`400`) أو مش موجود في الداتابيز (`404`).
4. **إيه الكود الجاهز اللي أقدر أعيد استخدامه (DRY)؟**
   - `controllers/handlersFactory.js` لكل عمليات الـ CRUD.
   - `middlewares/validationMiddleware.js` لرد أخطاء الـ Validation.
5. **إزاي الـ Feature دي بتتربط بباقي النظام (Relations)؟**
   - ربط `Product.colors` بـ `Color` بدل Strings عشوائية + عمل `populate` لعرض الاسم والـ Hex Code للـ Frontend.

---

## ثانياً: خطوات التنفيذ بالترتيب

### المستوى الأول (الأساسي): بناء Feature الـ `Colors`

#### الخطوة 1 — الـ Model (`models/colorModel.js`)
- [ ] انشئ ملف جديد `models/colorModel.js` (ممكن تبص على `models/brandModel.js` كمرجع للهيكل بس اكتبه بإيدك).
- [ ] عرّف الـ Schema بالحقول التالية:
  - `name`: `String`, `required`, `unique`, `trim`, `minlength: 2`, `maxlength: 32`.
  - `slug`: `String`, `lowercase: true`.
  - `hexCode`: `String`, `required`, `unique`, `trim`, `uppercase: true` (عشان `#ff0000` و `#FF0000` يتوحدوا وما يتكرروش).
- [ ] فعّل `{ timestamps: true }`.
- [ ] صدّر الموديل باسم `'Color'`.

#### الخطوة 2 — الـ Validation (`validations/validationColor.js`)
- [ ] انشئ ملف `validations/validationColor.js` يصدر 4 مصفوفات:
  - `getColorValidation`: فحص `param('id').isMongoId()`.
  - `createColorValidation`:
    - `name`: مطلوب، `trim`، طوله من `2` إلى `32`، وفي `.custom()` يولّد `req.body.slug = slugify(val)` (مع حارس `if (typeof val === 'string')` و `return true`).
    - `hexCode`: مطلوب، `trim`، يتحقق إنه Hex Color صحيح يبدأ بـ `#` باستخدام `.matches(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/)`.
  - `updateColorValidation`:
    - فحص `param('id').isMongoId()`.
    - خلي `name` و `hexCode` اختياريين (`.optional()`) عشان يدعم **التعديل الجزئي** (تعدّل الاسم بس أو الكود بس)، ولو `name` اتبعت يتحدث `req.body.slug` تلقائياً!
  - `deleteColorValidation`: فحص `param('id').isMongoId()`.
- [ ] أضف `validationMiddleware` في آخر كل مصفوفة.

#### الخطوة 3 — الـ Controller (`controllers/colorController.js`)
- [ ] انشئ `controllers/colorController.js` واستخدم `handlersFactory`:
  - `getColors` ← `factory.getAll(Color, 'Colors')`
  - `getSingleColor` ← `factory.getOne(Color)`
  - `createColor` ← `factory.createOne(Color)`
  - `updateColor` ← `factory.updateOne(Color)`
  - `deleteColor` ← `factory.deleteOne(Color)`

#### الخطوة 4 — الـ Route (`routes/colorRoute.js`) وربطه في `server.js`
- [ ] انشئ `routes/colorRoute.js` واربط الـ 5 endpoints (`GET /`, `POST /`, `GET /:id`, `PUT /:id`, `DELETE /:id`) بالـ validations والـ controller.
- [ ] افتح `server.js` واعمل `require` لـ `colorRoute` واربطه على المسار:
  ```js
  app.use('/api/v1/colors', colorRoute);
  ```

---

### المستوى الثاني (تحدي Pro — اختياري بعد نجاح المستوى الأول)

الهدف هنا إنك تطبّق بإيدك حتة **العلاقات + `new Set` + `$in` + `populate`**:

- [ ] في `models/productModel.js`: غيّر `colors` من `[String]` إلى:
  ```js
  colors: [
    {
      type: mongoose.Schema.ObjectId,
      ref: 'Color'
    }
  ]
  ```
- [ ] في `validations/productValidation.js`: عدّل فحص `colors` ليتحقق من:
  - إن `colors` مصفوفة (`.isArray()`).
  - إن كل عنصر في `colors.*` هو `isMongoId()`.
  - عدم وجود IDs مكررة باستخدام `new Set(colorIds).size !== colorIds.length`.
  - إن كل الـ IDs موجودة فعلاً في جدول `Color` باستخدام `ColorModel.find({ _id: { $in: colorIds } }).select('_id')` ومقارنة الطول.
- [ ] في `controllers/productController.js`: خلّي `populate` يجيب الاتنين معاً (`category` و `colors`) عن طريق تمرير مصفوفة للـ `populateOpt`:
  ```js
  const productPopulateOpt = [
    { path: 'category', select: 'name' },
    { path: 'colors', select: 'name hexCode' }
  ];
  ```

---

## ثالثاً: اختبر شغلك في Postman (Checklist)

بعد ما تخلص، جرّب الـ 7 حالات دول في Postman بنفسك:

- [ ] **إنشاء لون جديد (`201 Created`):** `POST /api/v1/colors` بـ `{ "name": "Midnight Red", "hexCode": "#ff0000" }` ← تأكد إن `slug` رجع `"midnight-red"` وإن `hexCode` اتخزن `"#FF0000"`.
- [ ] **تكرار الاسم أو الكود (`400 Bad Request`):** ابعت نفس `POST` تاني ← تأكد إن `handleDuplicateFieldsDB` مسكتها ورجعت `400` برسالة واضحة.
- [ ] **كود لون غلط (`400 Bad Request`):** ابعت `hexCode: "not-a-color"` أو `"FF0000"` (بدون `#`) ← تأكد إنها اترفضت بـ Validation Error.
- [ ] **البحث والترتيب والـ Pagination (`200 OK`):** `GET /api/v1/colors?keyword=red&sort=name&fields=name,hexCode&page=1&limit=5` ← تأكد إن `pagination` و `fields` و `keyword` شغالين صح.
- [ ] **تعديل جزئي (`200 OK`):** `PUT /api/v1/colors/:id` بـ `{ "name": "Crimson Red" }` فقط (من غير `hexCode`) ← تأكد إن الاسم والـ `slug` اتحدثوا والـ `hexCode` فضل زي ما هو.
- [ ] **الحذف (`204 No Content`):** `DELETE /api/v1/colors/:id` ← يرجع `204` بدون Body.
- [ ] **غير موجود (`404 Not Found`):** `GET /api/v1/colors/:deletedId` ← يرجع `404` برسالة `No document for this id ...`.

---

## الخطوة الأخيرة: Code Review
بعد ما تخلص وتشغّل ESLint (`npm run lint`)، قولي **"اعمل Code Review على شغلي"** عشان نراجعه سوا زي ما بيحصل في الشركات الحقيقية!
