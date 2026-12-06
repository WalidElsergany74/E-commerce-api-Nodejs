import { z } from 'zod';
import { mongoIdSchema } from '../../shared/validations/common.schema';

export const toggleWishlistSchema = z.object({
  params: z.object({
    productId: mongoIdSchema('product')
  })
});
