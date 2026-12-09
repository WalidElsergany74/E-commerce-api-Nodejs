import xss from 'xss';
import { type NextFunction, type Request, type Response } from 'express';

const clean = (data: any): any => {
  if (typeof data === 'string') return xss(data);
  if (Array.isArray(data)) return data.map(clean);
  if (data && typeof data === 'object') {
    for (const key of Object.keys(data)) {
      if (!key.toLowerCase().includes('password')) {
        data[key] = clean(data[key]);
      }
    }
  }
  return data;
};

export const xssSanitize = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  if (req.body) req.body = clean(req.body);
  if (req.query) req.query = clean(req.query);
  if (req.params) req.params = clean(req.params);
  next();
};
