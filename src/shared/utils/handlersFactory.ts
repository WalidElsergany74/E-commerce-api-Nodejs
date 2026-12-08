import { Request, Response } from 'express';
import { Model, PopulateOptions } from 'mongoose';
import slugify from 'slugify';
import AppError from './appError';
import APIFeatures from './apiFeatures';

// Helper بسيط لتوليد الـ slug لو فيه title أو name (البيانات متحققة مسبقاً عبر Zod)
export const addSlug = (body: Record<string, any>): any => {
  const data = { ...body };
  if (data.title) {
    data.slug = slugify(data.title, { lower: true });
  } else if (data.name) {
    data.slug = slugify(data.name, { lower: true });
  }
  return data;
};

export const deleteOne = <DocType>(model: Model<DocType>) => {
  return async (req: Request, res: Response) => {
    const { id } = req.params;
    const document = await model.findByIdAndDelete(id);

    if (!document) {
      throw new AppError(`No document for this id ${id}`, 404);
    }

    res.status(200).json({
      status: 'success',
      message: `${model.modelName} deleted successfully`
    });
  };
};

export const updateOne = <DocType>(model: Model<DocType>) => {
  return async (req: Request, res: Response) => {
    const { id } = req.params;
    const body = addSlug(req.body);

    const document = await model.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true
    });

    if (!document) {
      throw new AppError(`No document for this id ${id}`, 404);
    }

    res.status(200).json({
      status: 'success',
      data: document
    });
  };
};

export const createOne = <DocType>(model: Model<DocType>) => {
  return async (req: Request, res: Response) => {
    const body = addSlug(req.body);
    const newDoc = await model.create(body);

    res.status(201).json({
      status: 'success',
      data: newDoc
    });
  };
};

export const getOne = <DocType>(
  model: Model<DocType>,
  populateOpt?: PopulateOptions | PopulateOptions[]
) => {
  return async (req: Request, res: Response) => {
    const { id } = req.params;
    const filter = res.locals.filterObject || {};
    let query = model.findOne({ ...filter, _id: id });

    if (populateOpt) {
      query = query.populate(populateOpt);
    }

    const document = await query;

    if (!document) {
      throw new AppError(`No document for this id ${id}`, 404);
    }

    res.status(200).json({
      status: 'success',
      data: document
    });
  };
};

export const getAll = <DocType>(
  model: Model<DocType>,
  modelName = '',
  populateOpt?: PopulateOptions | PopulateOptions[]
) => {
  return async (req: Request, res: Response) => {
    const filter = res.locals.filterObject || {};

    const apiFeature = new APIFeatures(model.find(filter), req.query)
      .filter()
      .search(modelName);

    // منع الـ query string من تغيير :categoryId في الـ Nested Route
    if (Object.keys(filter).length > 0) {
      apiFeature.mongooseQuery = apiFeature.mongooseQuery.find(filter);
    }

    const finalFilter = apiFeature.mongooseQuery.getFilter();

    apiFeature.pagination().sort().limitFields();

    if (populateOpt) {
      apiFeature.mongooseQuery = apiFeature.mongooseQuery.populate(populateOpt);
    }

    // تشغيل العدّ وجلب البيانات بالتوازي (Parallel) لتقليل وقت الـ Request للنص
    const [total, documents] = await Promise.all([
      model.countDocuments(finalFilter),
      apiFeature.mongooseQuery
    ]);

    res.status(200).json({
      status: 'success',
      results: documents.length,
      data: documents,
      pagination: apiFeature.buildPagination(total)
    });
  };
};
