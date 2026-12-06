// Zod library for request validation and cleaning extra fields.
// مكتبة زود للتحقق من صحة البيانات الواردة وتنظيف أي حقول زيادة.
import { z } from 'zod';

// Shared validation helpers to avoid repeating MongoDB ObjectId regex everywhere.
// دوال تحقق مشتركة عشان منكررش التحقق من شكل المعرّف في كل ملف.
import {
  idParamSchema,
  mongoIdSchema
} from '../../shared/validations/common.schema';

// Custom error class used to return exact HTTP status codes like 404 and 403 instead of 422.
// كلاس أخطاء مخصص عشان نرجّع كود الحالة الصح زي 404 و 403 بدل 422 بتاعة التحقق.
import AppError from '../../shared/utils/appError';

// Review Mongoose model used inside async database checks in this file.
// موديل التقييمات عشان نعمل استعلامات التحقق في قاعدة البيانات هنا.
import ReviewModel from './review.model';

// ============================================================================
// How data arrives here (validate.middleware.ts):
// إزاي البيانات بتوصل للملف ده:
// protect middleware decodes the JWT token and attaches the user to req.user.
// ميدلوير الحماية بيفك التوكن ويحط بيانات المستخدم في الطلب.
// Then validate middleware passes { body, params, query, userId } into schema.parseAsync.
// وبعدها ميدلوير التحقق بيبعت البودي والبارامز والكويري ومعرّف المستخدم لـ زود.
// After parsing succeeds, validate replaces req.body with the cleaned parsed.body.
// وبعد ما التحقق ينجح بيستبدل بودي الطلب بالنسخة النضيفة اللي طلعت من زود.
// ============================================================================

// Base body schema shared between create and update review schemas.
// السكيما الأساسية لبيانات التقييم والمشتركة بين الإنشاء والتعديل.
// Notice "user" is intentionally NOT here so no client can fake another user's ID in the body.
// لاحظ إن حقل المستخدم مش موجود هنا قصدًا عشان محدش يقدر يبعت معرّف شخص تاني في البودي.
const reviewBodySchema = z.object({
  // Valid 24-char hex MongoDB ObjectId for the product (from body on direct route, or setBodyProductToReqBody on nested route).
  // لازم يكون معرّف منتج سليم، بيجي من البودي في الراوت المباشر أو من الرابط في الراوت المتداخل.
  product: mongoIdSchema('product'),

  // Numeric rating restricted between 1 and 5 stars (decimals like 4.5 are allowed).
  // التقييم لازم يكون رقم بين 1 و 5 ومسموح بالكسور زي أربعة ونص.
  rating: z
    .number()
    .min(1, { message: 'Rating must be at least 1' })
    .max(5, { message: 'Rating cannot exceed 5' }),

  // trim() runs BEFORE min(1) so spaces-only comments like "   " are rejected.
  // إزالة المسافات بتشتغل قبل التحقق من الطول عشان نرفض التعليقات اللي كلها مسافات فاضية.
  comment: z.string().trim().min(1, { message: 'Comment is required' })
});

// Shared helper called by updateReviewSchema and deleteReviewSchema to avoid duplicate code.
// دالة مساعدة مشتركة بين التعديل والحذف عشان منكررش نفس كود التحقق من الملكية.
// Checks 3 things: review exists (404), belongs to nested product if provided (404), and belongs to logged-in user (403).
// بتتأكد من ثلاث حاجات: وجود التقييم، إنه تابع لنفس المنتج لو جاي من راوت متداخل، وإنه بتاع نفس المستخدم.
const checkReviewOwnership = async (
  reviewId: string,
  userId: string,
  productId?: string
) => {
  // Fetch only "user" and "product" fields instead of the full document for better performance.
  // بنجيب حقلي المستخدم والمنتج بس بدل المستند كله عشان الأداء يكون أسرع وأخف.
  const review = await ReviewModel.findById(reviewId).select('user product');

  // Throw AppError (404) instead of ctx.addIssue, because ctx.addIssue always returns 422.
  // بنرمي خطأ مخصص بكود 404 بدل خطأ تحقق لأن أخطاء التحقق بترجع دايمًا 422.
  if (!review) {
    throw new AppError(`No review found for this id: ${reviewId}`, 404);
  }

  // Only runs on nested routes like PUT /api/v1/products/:productId/reviews/:id.
  // الشرط ده بيشتغل بس في الراوت المتداخل لما يكون فيه معرّف منتج في الرابط.
  if (productId) {
    // populated('product') returns the raw ObjectId if populated; otherwise falls back to review.product.
    // الدالة دي بترجّع المعرّف الأصلي لو معموله ربط بيانات ولو لأ بترجّع القيمة المباشرة.
    const reviewProductId = (
      review.populated('product') ?? review.product
    )?.toString();

    // Prevent editing a review under a different product's URL.
    // بنمنع تعديل تقييم من خلال رابط منتج تاني مش بتاعه.
    if (reviewProductId !== productId) {
      throw new AppError(
        `No review found for this id: ${reviewId} on product: ${productId}`,
        404
      );
    }
  }

  // Because review.model.ts has a pre(/^find/) hook that populates "user" into { _id, name, profileImage },
  // عشان موديل التقييمات بيعمل ربط تلقائي لحقل المستخدم فيحوله لأوبجكت فيه الاسم والصورة
  // calling review.user.toString() directly would fail and return 403 for everyone.
  // فلو حوّلناه لنص مباشرة المقارنة هتفشل وهيرجع ممنوع حتى لصاحب التقييم نفسه.
  // review.populated('user') safely extracts the original ObjectId before population.
  // الدالة دي بتستخرج المعرّف الأصلي قبل الربط وبنحوّله لنص عشان نعرف نقارنه.
  const ownerId = (review.populated('user') ?? review.user)?.toString();

  // Compare review owner ID against the logged-in user ID from the JWT token (403 Forbidden if different).
  // بنقارن صاحب التقييم بالمستخدم المسجّل دخول من التوكن ولو مختلفين بنرجّع 403 غير مسموح.
  if (ownerId !== userId) {
    throw new AppError('You are not allowed to perform this action', 403);
  }
};

// ============================================================================
// GET /api/v1/reviews/:id
// التحقق من طلب جلب تقييم واحد
// ============================================================================
// Validates that params.id is a valid MongoDB ObjectId before hitting the database (prevents CastError).
// بيتأكد إن المعرّف في الرابط سليم قبل ما نوصل لقاعدة البيانات.
export const getReviewSchema = idParamSchema('review');

// ============================================================================
// POST /api/v1/reviews  |  POST /api/v1/products/:productId/reviews
// التحقق من طلب إنشاء تقييم جديد في الراوت المباشر أو المتداخل
// ============================================================================
export const createReviewSchema = z
  .object({
    // Comes from validate.middleware.ts -> req.user?._id?.toString() (decoded from JWT by protect).
    // جاي من ميدلوير التحقق اللي أخده من التوكن بعد ميدلوير الحماية.
    userId: mongoIdSchema('user'),

    // Comes from req.body (product is injected from params.productId by setBodyProductToReqBody on nested routes).
    // جاي من بودي الطلب وفي الراوت المتداخل الميدلوير بيحط معرّف المنتج من الرابط قبل التحقق.
    body: reviewBodySchema
  })
  // superRefine ONLY runs after the basic z.object checks above pass (no wasted DB query on invalid IDs).
  // الدالة دي مبتشتغلش غير بعد ما البيانات اللي فوق تنجح عشان منعملش استعلام ببيانات غلط.
  // { userId, body } is destructured from the validated output of z.object above.
  // القيمتين دول جايين من ناتج التحقق اللي فوق مباشرة.
  .superRefine(async ({ userId, body }, ctx) => {
    // Enforce business rule: one review per user per product (backed by a DB unique index for race conditions).
    // قاعدة العمل: تقييم واحد بس لكل مستخدم على نفس المنتج ومدعومة بفهرس فريد في قاعدة البيانات.
    // exists() is faster than findOne() because we only need to know if a matching document exists.
    // بنستخدم دالة التحقق من الوجود بدل جلب المستند كامل لأنها أسرع وأخف.
    const alreadyReviewed = await ReviewModel.exists({
      user: userId,
      product: body.product
    });

    if (alreadyReviewed) {
      // path starts with 'body' because error.middleware.ts runs issue.path.slice(1), returning path: "product" with HTTP 422.
      // المسار بيبدأ بكلمة بودي لأن ميدلوير الأخطاء بيشيل أول جزء فيرجّع اسم الحقل نضيف بكود 422.
      ctx.addIssue({
        code: 'custom',
        path: ['body', 'product'],
        message: 'You have already reviewed this product'
      });
    }
  })
  // Inject the real logged-in userId into parsed.body so handlersFactory.createOne saves the true owner.
  // بنضيف معرّف المستخدم الحقيقي جوا البودي النضيف عشان الكونترولر يحفظ صاحب التقييم الصحيح.
  // validate.middleware.ts then assigns req.body = parsed.body automatically (no custom controller needed).
  // وبعدها ميدلوير التحقق بيبدّل بودي الطلب تلقائي من غير ما نحتاج كونترولر مخصص.
  .transform(({ userId, body }) => ({
    body: { ...body, user: userId }
  }));

// ============================================================================
// PUT /api/v1/reviews/:id  |  PUT /api/v1/products/:productId/reviews/:id
// التحقق من طلب تعديل تقييم في الراوت المباشر أو المتداخل
// ============================================================================
export const updateReviewSchema = z
  .object({
    // Logged-in user ID from JWT token (via validate.middleware.ts).
    // معرّف المستخدم المسجّل دخول من التوكن عن طريق ميدلوير التحقق.
    userId: mongoIdSchema('user'),

    // Route parameters from Express (req.params).
    // المتغيرات اللي جاية من الرابط نفسه.
    params: z.object({
      // Required review ID from /:id.
      // معرّف التقييم المطلوب تعديله وإجباري وجوده.
      id: mongoIdSchema('review'),

      // Optional product ID — only present on nested route /products/:productId/reviews/:id (thanks to mergeParams: true).
      // معرّف المنتج اختياري وبيكون موجود بس لما الطلب ييجي من الراوت المتداخل.
      productId: mongoIdSchema('product').optional()
    }),

    body: reviewBodySchema
      // Remove "product" so a user can NEVER move their review to a different product (Zod strips it even if sent).
      // بنشيل حقل المنتج عشان المستخدم ميقدرش ينقل تقييمه لمنتج تاني وحتى لو بعته بيتمسح تلقائي.
      .omit({ product: true })
      // Make "rating" and "comment" optional so the user can update either one or both.
      // بنخلي التقييم والتعليق اختياريين عشان يقدر يعدّل واحد منهم بس أو الاتنين مع بعض.
      .partial()
      // Reject empty update requests like {} or bodies containing only stripped/disallowed fields.
      // بنرفض طلبات التعديل الفاضية أو اللي فيها حقول مش مسموحة بس.
      .refine((data) => Object.keys(data).length > 0, {
        message: 'At least one field must be provided for update'
      })
  })
  // After params and body formats are valid, verify existence (404), product match (404), and ownership (403).
  // بعد ما نتأكد إن شكل البيانات سليم، بنتحقق من وجود التقييم ومطابقة المنتج وملكية المستخدم.
  .superRefine(async ({ userId, params }) => {
    await checkReviewOwnership(params.id, userId, params.productId);
  });

// ============================================================================
// DELETE /api/v1/reviews/:id  |  DELETE /api/v1/products/:productId/reviews/:id
// التحقق من طلب حذف تقييم
// ============================================================================
export const deleteReviewSchema = z
  .object({
    // Logged-in user ID from JWT token (via validate.middleware.ts).
    // معرّف المستخدم المسجّل دخول من التوكن عن طريق ميدلوير التحقق.
    userId: mongoIdSchema('user'),

    // Review ID from URL parameter /:id.
    // معرّف التقييم المطلوب حذفه من الرابط.
    params: z.object({
      id: mongoIdSchema('review')
    })
  })
  // Only the review owner can delete it (returns 404 if missing, 403 if owned by another user).
  // صاحب التقييم بس هو اللي يقدر يحذفه، وبيرجّع 404 لو مش موجود و 403 لو بتاع مستخدم تاني.
  .superRefine(async ({ userId, params }) => {
    await checkReviewOwnership(params.id, userId);
  });
