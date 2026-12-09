import {
  bearerSecurity,
  idParam,
  langParams,
  listQueryParams,
  listResponse,
  singleResponse
} from '../components';
import { type OpenApiPaths, type OpenApiRecord } from '../types';

const localizedImageBody = (enExample: string, arExample: string) => ({
  required: true,
  content: {
    'multipart/form-data': {
      schema: {
        type: 'object',
        required: ['name[en]', 'name[ar]'],
        properties: {
          'name[en]': {
            type: 'string',
            minLength: 2,
            maxLength: 50,
            example: enExample
          },
          'name[ar]': {
            type: 'string',
            minLength: 2,
            maxLength: 50,
            example: arExample
          },
          image: {
            type: 'string',
            format: 'binary',
            description: 'Optional image upload (max 5MB).'
          }
        }
      }
    },
    'application/json': {
      schema: {
        type: 'object',
        required: ['name'],
        properties: {
          name: {
            type: 'object',
            required: ['en', 'ar'],
            properties: {
              en: { type: 'string', example: enExample },
              ar: { type: 'string', example: arExample }
            }
          },
          image: { type: 'string', description: 'Optional image URL.' }
        }
      }
    }
  }
});

const categoryIdParam: OpenApiRecord = {
  name: 'categoryId',
  in: 'path',
  required: true,
  description: 'Parent category MongoDB ObjectId.',
  schema: { type: 'string', example: '665f1a2b3c4d5e6f7a8b9c0d' }
};

export const catalogPaths: OpenApiPaths = {
  '/api/v1/categories': {
    get: {
      tags: ['Categories'],
      summary: 'List all categories',
      parameters: listQueryParams,
      responses: {
        200: listResponse('Category', 'Paginated list of categories.')
      }
    },
    post: {
      tags: ['Categories'],
      summary: 'Create a category (Admin / Manager)',
      security: bearerSecurity,
      parameters: langParams,
      requestBody: localizedImageBody('Tops & Polos', 'تيشيرتات وبولو'),
      responses: {
        201: singleResponse('Category', 'Category created.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    }
  },
  '/api/v1/categories/{id}': {
    get: {
      tags: ['Categories'],
      summary: 'Get category by ID',
      parameters: [...langParams, idParam],
      responses: {
        200: singleResponse('Category', 'Category details.'),
        404: { $ref: '#/components/responses/NotFound' }
      }
    },
    put: {
      tags: ['Categories'],
      summary: 'Update category by ID (Admin / Manager)',
      security: bearerSecurity,
      parameters: [...langParams, idParam],
      requestBody: localizedImageBody('Outerwear', 'ملابس خارجية'),
      responses: {
        200: singleResponse('Category', 'Category updated.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    },
    delete: {
      tags: ['Categories'],
      summary: 'Delete category by ID (Admin / Manager)',
      security: bearerSecurity,
      parameters: [...langParams, idParam],
      responses: {
        200: { $ref: '#/components/responses/DeletedSuccess' },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' }
      }
    }
  },
  '/api/v1/categories/{categoryId}/subcategories': {
    get: {
      tags: ['SubCategories'],
      summary: 'List subcategories for a specific category',
      parameters: [...listQueryParams, categoryIdParam],
      responses: {
        200: listResponse(
          'SubCategory',
          'Subcategories under the specified category.'
        )
      }
    },
    post: {
      tags: ['SubCategories'],
      summary: 'Create a subcategory under a category (Admin / Manager)',
      security: bearerSecurity,
      parameters: [...langParams, categoryIdParam],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name'],
              properties: {
                name: { $ref: '#/components/schemas/LocalizedText' }
              }
            }
          }
        }
      },
      responses: {
        201: singleResponse('SubCategory', 'SubCategory created.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    }
  },
  '/api/v1/subcategories': {
    get: {
      tags: ['SubCategories'],
      summary: 'List all subcategories',
      parameters: listQueryParams,
      responses: {
        200: listResponse('SubCategory', 'Paginated list of subcategories.')
      }
    },
    post: {
      tags: ['SubCategories'],
      summary: 'Create a subcategory (Admin / Manager)',
      security: bearerSecurity,
      parameters: langParams,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name', 'category'],
              properties: {
                name: { $ref: '#/components/schemas/LocalizedText' },
                category: {
                  type: 'string',
                  example: '665f1a2b3c4d5e6f7a8b9c0d'
                }
              }
            }
          }
        }
      },
      responses: {
        201: singleResponse('SubCategory', 'SubCategory created.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    }
  },
  '/api/v1/subcategories/{id}': {
    get: {
      tags: ['SubCategories'],
      summary: 'Get subcategory by ID',
      parameters: [...langParams, idParam],
      responses: {
        200: singleResponse('SubCategory', 'SubCategory details.'),
        404: { $ref: '#/components/responses/NotFound' }
      }
    },
    put: {
      tags: ['SubCategories'],
      summary: 'Update subcategory by ID (Admin / Manager)',
      security: bearerSecurity,
      parameters: [...langParams, idParam],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name', 'category'],
              properties: {
                name: { $ref: '#/components/schemas/LocalizedText' },
                category: {
                  type: 'string',
                  example: '665f1a2b3c4d5e6f7a8b9c0d'
                }
              }
            }
          }
        }
      },
      responses: {
        200: singleResponse('SubCategory', 'SubCategory updated.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    },
    delete: {
      tags: ['SubCategories'],
      summary: 'Delete subcategory by ID (Admin / Manager)',
      security: bearerSecurity,
      parameters: [...langParams, idParam],
      responses: {
        200: { $ref: '#/components/responses/DeletedSuccess' },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' }
      }
    }
  },
  '/api/v1/brands': {
    get: {
      tags: ['Brands'],
      summary: 'List all brands',
      parameters: listQueryParams,
      responses: {
        200: listResponse('Brand', 'Paginated list of brands.')
      }
    },
    post: {
      tags: ['Brands'],
      summary: 'Create a brand (Admin / Manager)',
      security: bearerSecurity,
      parameters: langParams,
      requestBody: localizedImageBody('Laurel Club', 'لوريل كلوب'),
      responses: {
        201: singleResponse('Brand', 'Brand created.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    }
  },
  '/api/v1/brands/{id}': {
    get: {
      tags: ['Brands'],
      summary: 'Get brand by ID',
      parameters: [...langParams, idParam],
      responses: {
        200: singleResponse('Brand', 'Brand details.'),
        404: { $ref: '#/components/responses/NotFound' }
      }
    },
    put: {
      tags: ['Brands'],
      summary: 'Update brand by ID (Admin / Manager)',
      security: bearerSecurity,
      parameters: [...langParams, idParam],
      requestBody: localizedImageBody('Soho Heritage', 'سوهو هيريتج'),
      responses: {
        200: singleResponse('Brand', 'Brand updated.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    },
    delete: {
      tags: ['Brands'],
      summary: 'Delete brand by ID (Admin / Manager)',
      security: bearerSecurity,
      parameters: [...langParams, idParam],
      responses: {
        200: { $ref: '#/components/responses/DeletedSuccess' },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' }
      }
    }
  },
  '/api/v1/colors': {
    get: {
      tags: ['Colors'],
      summary: 'List all colors',
      parameters: listQueryParams,
      responses: {
        200: listResponse('Color', 'Paginated list of colors.')
      }
    },
    post: {
      tags: ['Colors'],
      summary: 'Create a color (Admin / Manager)',
      security: bearerSecurity,
      parameters: langParams,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name', 'hexCode'],
              properties: {
                name: {
                  type: 'object',
                  required: ['en', 'ar'],
                  properties: {
                    en: { type: 'string', example: 'Navy Blue' },
                    ar: { type: 'string', example: 'كحلي' }
                  }
                },
                hexCode: { type: 'string', example: '#001F3F' }
              }
            }
          }
        }
      },
      responses: {
        201: singleResponse('Color', 'Color created.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    }
  },
  '/api/v1/colors/{id}': {
    get: {
      tags: ['Colors'],
      summary: 'Get color by ID',
      parameters: [...langParams, idParam],
      responses: {
        200: singleResponse('Color', 'Color details.'),
        404: { $ref: '#/components/responses/NotFound' }
      }
    },
    put: {
      tags: ['Colors'],
      summary: 'Update color by ID (Admin / Manager)',
      security: bearerSecurity,
      parameters: [...langParams, idParam],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                name: { $ref: '#/components/schemas/LocalizedText' },
                hexCode: { type: 'string', example: '#112233' }
              }
            }
          }
        }
      },
      responses: {
        200: singleResponse('Color', 'Color updated.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    },
    delete: {
      tags: ['Colors'],
      summary: 'Delete color by ID (Admin / Manager)',
      security: bearerSecurity,
      parameters: [...langParams, idParam],
      responses: {
        200: { $ref: '#/components/responses/DeletedSuccess' },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' }
      }
    }
  },
  '/api/v1/sizes': {
    get: {
      tags: ['Sizes'],
      summary: 'List all sizes',
      parameters: listQueryParams,
      responses: {
        200: listResponse('Size', 'Paginated list of sizes.')
      }
    },
    post: {
      tags: ['Sizes'],
      summary: 'Create a size (Admin / Manager)',
      security: bearerSecurity,
      parameters: langParams,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name'],
              properties: {
                name: {
                  type: 'string',
                  minLength: 1,
                  maxLength: 15,
                  example: 'XL'
                }
              }
            }
          }
        }
      },
      responses: {
        201: singleResponse('Size', 'Size created.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    }
  },
  '/api/v1/sizes/{id}': {
    get: {
      tags: ['Sizes'],
      summary: 'Get size by ID',
      parameters: [...langParams, idParam],
      responses: {
        200: singleResponse('Size', 'Size details.'),
        404: { $ref: '#/components/responses/NotFound' }
      }
    },
    put: {
      tags: ['Sizes'],
      summary: 'Update size by ID (Admin / Manager)',
      security: bearerSecurity,
      parameters: [...langParams, idParam],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name'],
              properties: {
                name: { type: 'string', example: 'XXL' }
              }
            }
          }
        }
      },
      responses: {
        200: singleResponse('Size', 'Size updated.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    },
    delete: {
      tags: ['Sizes'],
      summary: 'Delete size by ID (Admin / Manager)',
      security: bearerSecurity,
      parameters: [...langParams, idParam],
      responses: {
        200: { $ref: '#/components/responses/DeletedSuccess' },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' }
      }
    }
  },
  '/api/v1/products': {
    get: {
      tags: ['Products'],
      summary: 'List products with filtering, search, sorting & pagination',
      description:
        'Supports comparison operators (`gte`, `gt`, `lte`, `lt`), bilingual `?keyword=` search across `en` and `ar`, locale-aware sorting (`?sort=title`, `?sort=-price`), field projection, and `?lang=all` for admin edit forms.',
      parameters: [
        ...listQueryParams,
        {
          name: 'category',
          in: 'query',
          description: 'Filter by category ObjectId.',
          schema: { type: 'string' }
        },
        {
          name: 'brand',
          in: 'query',
          description: 'Filter by brand ObjectId.',
          schema: { type: 'string' }
        },
        {
          name: 'price[gte]',
          in: 'query',
          description: 'Minimum price (EGP).',
          schema: { type: 'number', example: 500 }
        },
        {
          name: 'price[lte]',
          in: 'query',
          description: 'Maximum price (EGP).',
          schema: { type: 'number', example: 3000 }
        },
        {
          name: 'ratingsAvg[gte]',
          in: 'query',
          description: 'Minimum average rating (0-5).',
          schema: { type: 'number', minimum: 0, maximum: 5 }
        }
      ],
      responses: {
        200: listResponse('Product', 'Paginated list of products.')
      }
    },
    post: {
      tags: ['Products'],
      summary: 'Create a product (Admin / Manager)',
      description:
        'Accepts `multipart/form-data` (uploads `imageCover` + up to 5 gallery `images`, max 5MB each) or `application/json` with external image URLs. Validates DB existence of `category`, `subcategory` (must belong to `category`), `colors`, and `sizes`.',
      security: bearerSecurity,
      parameters: langParams,
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: {
              type: 'object',
              required: [
                'title[en]',
                'title[ar]',
                'description[en]',
                'description[ar]',
                'stock',
                'price',
                'imageCover',
                'sizes',
                'category'
              ],
              properties: {
                'title[en]': { type: 'string', example: 'Classic Polo Shirt' },
                'title[ar]': {
                  type: 'string',
                  example: 'تيشيرت بولو كلاسيك'
                },
                'description[en]': {
                  type: 'string',
                  example: '100% breathable cotton pique polo shirt.'
                },
                'description[ar]': {
                  type: 'string',
                  example: 'تيشيرت بولو قطن 100% مريح.'
                },
                stock: { type: 'integer', minimum: 0, example: 25 },
                price: {
                  type: 'number',
                  minimum: 0,
                  maximum: 200000,
                  example: 1490
                },
                priceAfterDiscount: { type: 'number', example: 1190 },
                imageCover: { type: 'string', format: 'binary' },
                images: {
                  type: 'array',
                  maxItems: 5,
                  items: { type: 'string', format: 'binary' }
                },
                category: { type: 'string' },
                subcategory: {
                  type: 'string',
                  description: 'Subcategory ObjectId or JSON array of IDs.'
                },
                brand: { type: 'string' },
                colors: {
                  type: 'string',
                  description: 'Color ObjectId or JSON array of IDs.'
                },
                sizes: {
                  type: 'string',
                  description:
                    'Required. Size ObjectId or JSON array of IDs (at least 1).'
                }
              }
            }
          },
          'application/json': {
            schema: {
              type: 'object',
              required: [
                'title',
                'description',
                'stock',
                'price',
                'imageCover',
                'sizes',
                'category'
              ],
              properties: {
                title: { $ref: '#/components/schemas/LocalizedText' },
                description: { $ref: '#/components/schemas/LocalizedText' },
                stock: { type: 'integer', example: 25 },
                price: { type: 'number', example: 1490 },
                priceAfterDiscount: { type: 'number', example: 1190 },
                imageCover: { type: 'string' },
                images: { type: 'array', items: { type: 'string' } },
                category: { type: 'string' },
                subcategory: { type: 'array', items: { type: 'string' } },
                brand: { type: 'string' },
                colors: { type: 'array', items: { type: 'string' } },
                sizes: { type: 'array', items: { type: 'string' } }
              }
            }
          }
        }
      },
      responses: {
        201: singleResponse('Product', 'Product created.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    }
  },
  '/api/v1/products/{id}': {
    get: {
      tags: ['Products'],
      summary: 'Get product details by ID (includes virtual reviews)',
      parameters: [...langParams, idParam],
      responses: {
        200: singleResponse('Product', 'Product details with reviews.'),
        404: { $ref: '#/components/responses/NotFound' }
      }
    },
    put: {
      tags: ['Products'],
      summary: 'Update product by ID (Admin / Manager)',
      security: bearerSecurity,
      parameters: [...langParams, idParam],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                title: { $ref: '#/components/schemas/LocalizedText' },
                description: { $ref: '#/components/schemas/LocalizedText' },
                stock: { type: 'integer' },
                price: { type: 'number' },
                priceAfterDiscount: { type: 'number' },
                category: { type: 'string' },
                subcategory: { type: 'array', items: { type: 'string' } },
                brand: { type: 'string' },
                colors: { type: 'array', items: { type: 'string' } },
                sizes: { type: 'array', items: { type: 'string' } }
              }
            }
          },
          'multipart/form-data': {
            schema: {
              type: 'object',
              properties: {
                'title[en]': { type: 'string' },
                'title[ar]': { type: 'string' },
                stock: { type: 'integer' },
                price: { type: 'number' },
                priceAfterDiscount: { type: 'number' },
                imageCover: { type: 'string', format: 'binary' },
                images: {
                  type: 'array',
                  maxItems: 5,
                  items: { type: 'string', format: 'binary' }
                }
              }
            }
          }
        }
      },
      responses: {
        200: singleResponse('Product', 'Product updated.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    },
    delete: {
      tags: ['Products'],
      summary: 'Delete product by ID (Admin only)',
      security: bearerSecurity,
      parameters: [...langParams, idParam],
      responses: {
        200: { $ref: '#/components/responses/DeletedSuccess' },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' }
      }
    }
  }
};
