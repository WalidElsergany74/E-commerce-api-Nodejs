const MAX_LIMIT = 100;
const LOCALIZED_NAME_MODELS = new Set([
  'Categories',
  'SubCategories',
  'Brands',
  'Colors'
]);

export interface PaginationResult {
  page: number;
  per_page: number;
  total: number;
  totalPages: number;
  next?: number;
  prev?: number;
}

class APIFeatures {
  mongooseQuery: any;

  queryString: Record<string, any>;

  paginationResult?: PaginationResult;

  page = 1;

  limit = 5;

  constructor(mongooseQuery: any, queryString: Record<string, any>) {
    this.mongooseQuery = mongooseQuery;
    this.queryString = queryString;
  }

  // 1) Filter (exact match + gte/gt/lte/lt)
  filter() {
    const queryObj = { ...this.queryString };
    const excludeFields = [
      'page',
      'sort',
      'limit',
      'fields',
      'keyword',
      'lang'
    ];
    excludeFields.forEach((field) => delete queryObj[field]);

    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(/\b(gte|gt|lte|lt)\b/g, (match) => `$${match}`);

    this.mongooseQuery = this.mongooseQuery.find(JSON.parse(queryStr));
    return this;
  }

  // 2) Pagination (default: page=1, limit=5, maxLimit=100)
  pagination(countDocuments?: number) {
    this.page = Math.max(Number(this.queryString.page) || 1, 1);
    const requestedLimit = Math.max(Number(this.queryString.limit) || 5, 1);
    this.limit = Math.min(requestedLimit, MAX_LIMIT);
    const skip = (this.page - 1) * this.limit;

    this.mongooseQuery = this.mongooseQuery.skip(skip).limit(this.limit);

    if (countDocuments !== undefined) {
      this.paginationResult = this.buildPagination(countDocuments);
    }
    return this;
  }

  buildPagination(total: number): PaginationResult {
    const totalPages = Math.ceil(total / this.limit);
    const pagination: PaginationResult = {
      page: this.page,
      per_page: this.limit,
      total,
      totalPages
    };

    if (this.page * this.limit < total) pagination.next = this.page + 1;
    if (this.page > 1) pagination.prev = this.page - 1;

    this.paginationResult = pagination;
    return pagination;
  }

  // 3) Sorting
  sort(modelName = '', lang = 'ar') {
    if (this.queryString.sort) {
      const sortBy = String(this.queryString.sort)
        .split(',')
        .map((token) => {
          const desc = token.startsWith('-');
          const field = desc ? token.slice(1) : token;
          if (modelName === 'Products' && field === 'title') {
            return `${desc ? '-' : ''}title.${lang}`;
          }
          if (LOCALIZED_NAME_MODELS.has(modelName) && field === 'name') {
            return `${desc ? '-' : ''}name.${lang}`;
          }
          return token;
        })
        .join(' ');
      this.mongooseQuery = this.mongooseQuery.sort(sortBy);
    } else {
      this.mongooseQuery = this.mongooseQuery.sort('-createdAt');
    }
    return this;
  }

  // 4) Limiting fields
  limitFields() {
    if (this.queryString.fields) {
      const fields = String(this.queryString.fields).split(',').join(' ');
      this.mongooseQuery = this.mongooseQuery.select(fields);
    } else {
      this.mongooseQuery = this.mongooseQuery.select('-__v');
    }
    return this;
  }

  // 5) Searching by keyword (searches both en & ar on localized models)
  search(modelName = '') {
    if (this.queryString.keyword) {
      const keyword = String(this.queryString.keyword)
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

      let query: Record<string, any>;
      if (modelName === 'Products') {
        query = {
          $or: [
            { 'title.en': { $regex: keyword, $options: 'i' } },
            { 'title.ar': { $regex: keyword, $options: 'i' } },
            { 'description.en': { $regex: keyword, $options: 'i' } },
            { 'description.ar': { $regex: keyword, $options: 'i' } }
          ]
        };
      } else if (LOCALIZED_NAME_MODELS.has(modelName)) {
        query = {
          $or: [
            { 'name.en': { $regex: keyword, $options: 'i' } },
            { 'name.ar': { $regex: keyword, $options: 'i' } },
            { slug: { $regex: keyword, $options: 'i' } }
          ]
        };
      } else {
        query = {
          $or: [
            { name: { $regex: keyword, $options: 'i' } },
            { slug: { $regex: keyword, $options: 'i' } }
          ]
        };
      }

      this.mongooseQuery = this.mongooseQuery.find(query);
    }
    return this;
  }
}

export default APIFeatures;
