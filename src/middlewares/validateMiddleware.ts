import { NextFunction, Request, Response } from 'express';
import { ZodType } from 'zod';

const validate = (schema: ZodType) => {
  return async (req: Request, _res: Response, next: NextFunction) => {
    const parsed: any = await schema.parseAsync({
      body: req.body || {},
      params: req.params,
      query: req.query,
      userId: req.user?._id?.toString()
    });

    // نحفظ الـ body النظيف اللي طلع من Zod (بعد إزالة أي حقول زيادة)
    if (parsed.body) {
      req.body = parsed.body;
    }

    next();
  };
};

export default validate;
