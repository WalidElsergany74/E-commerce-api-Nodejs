import multer from 'multer';
import AppError from '../utils/appError';
import { Request } from 'express';
export const uploadSingleImage = (fieldname: string) => {
  //  DiskStorage engine
  // const multerStorage = multer.diskStorage({
  //   destination(req, file, callback) {
  //     callback(null, 'uploads/categories');
  //   },
  //   filename(req, file, callback) {
  //     // category-${id}-Date.now().png
  //     const ext = file.mimetype.split('/')[1];
  //     const filename = `category-${uuidv4()}-${Date.now()}.${ext}`;
  //     callback(null, filename);
  //   }
  // });
  // Memory storage
  const multerStorage = multer.memoryStorage();
  //  Filter File
  const multerFilter = function (req: Request, file: any, cb: any): void {
    if (file.mimetype.startsWith('image')) {
      cb(null, true);
    } else {
      cb(new AppError('Only Images allowed', 400), false);
    }
  };
  const upload = multer({ storage: multerStorage, fileFilter: multerFilter });

  return upload.single(fieldname);
};
