import { Request, Response } from 'express';
import { Model, PopulateOptions } from 'mongoose';
import slugify from 'slugify';
import AppError from './appError';
import APIFeatures from './apiFeatures';
import { localizeData } from './localize';

export const addSlug = (body: Record<string, any>): any => {
  const data = { ...body };
  const title = typeof data.title === 'object' ? data.title?.en : data.title;
  const name = typeof data.name === 'object' ? data.name?.en : data.name;

  if (title) {
    data.slug = slugify(title, { lower: true });
  } else if (name) {
    data.slug = slugify(name, { lower: true });
  }
  return data;
};

export const deleteOne = <DocType>(model: Model<DocType>) => {
  return async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const document = await model.findByIdAndDelete(id);

    if (!document) {
      throw new AppError(res.__('DOCUMENT_NOT_FOUND', { id }), 404);
    }

    const resource = res.__(`MODELS.${model.modelName}`);
    res.status(200).json({
      status: 'success',
      message: res.__('DELETED_SUCCESS', { resource })
    });
  };
};

export const updateOne = <DocType>(model: Model<DocType>) => {
  return async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const body = addSlug(req.body);

    const document = await model.findByIdAndUpdate(id, body, {
      new: true,
      runValidators: true
    });

    if (!document) {
      throw new AppError(res.__('DOCUMENT_NOT_FOUND', { id }), 404);
    }

    res.status(200).json({
      status: 'success',
      data: localizeData(document, res.getLocale(), req.query.lang === 'all')
    });
  };
};

export const createOne = <DocType>(model: Model<DocType>) => {
  return async (req: Request, res: Response) => {
    const body = addSlug(req.body);
    const newDoc = await model.create(body);

    res.status(201).json({
      status: 'success',
      data: localizeData(newDoc, res.getLocale(), req.query.lang === 'all')
    });
  };
};

export const getOne = <DocType>(
  model: Model<DocType>,
  populateOpt?: PopulateOptions | PopulateOptions[]
) => {
  return async (req: Request, res: Response) => {
    const id = String(req.params.id);
    const filter = res.locals.filterObject || {};
    let query = model.findOne({ ...filter, _id: id });

    if (populateOpt) {
      query = query.populate(populateOpt);
    }

    const document = await query;

    if (!document) {
      throw new AppError(res.__('DOCUMENT_NOT_FOUND', { id }), 404);
    }

    res.status(200).json({
      status: 'success',
      data: localizeData(document, res.getLocale(), req.query.lang === 'all')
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

    if (Object.keys(filter).length > 0) {
      apiFeature.mongooseQuery = apiFeature.mongooseQuery.find(filter);
    }

    const finalFilter = apiFeature.mongooseQuery.getFilter();

    apiFeature.pagination().sort(modelName, res.getLocale()).limitFields();

    if (populateOpt) {
      apiFeature.mongooseQuery = apiFeature.mongooseQuery.populate(populateOpt);
    }

    const [total, documents] = await Promise.all([
      model.countDocuments(finalFilter),
      apiFeature.mongooseQuery
    ]);

    res.status(200).json({
      status: 'success',
      results: documents.length,
      data: localizeData(documents, res.getLocale(), req.query.lang === 'all'),
      pagination: apiFeature.buildPagination(total)
    });
  };
};
