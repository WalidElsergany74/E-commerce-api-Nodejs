import { type OpenApiRecord } from './types';

export const bearerSecurity = [{ bearerAuth: [] }];

export const langParams = [
  { $ref: '#/components/parameters/AcceptLanguage' },
  { $ref: '#/components/parameters/LangQuery' }
];

export const listQueryParams = [
  ...langParams,
  { $ref: '#/components/parameters/Page' },
  { $ref: '#/components/parameters/Limit' },
  { $ref: '#/components/parameters/Sort' },
  { $ref: '#/components/parameters/Keyword' },
  { $ref: '#/components/parameters/Fields' }
];

export const idParam = { $ref: '#/components/parameters/ResourceId' };

export const listResponse = (schemaName: string, description: string) => ({
  description,
  content: {
    'application/json': {
      schema: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'success' },
          results: { type: 'integer', example: 5 },
          data: {
            type: 'array',
            items: { $ref: `#/components/schemas/${schemaName}` }
          },
          pagination: { $ref: '#/components/schemas/Pagination' }
        }
      }
    }
  }
});

export const singleResponse = (schemaName: string, description: string) => ({
  description,
  content: {
    'application/json': {
      schema: {
        type: 'object',
        properties: {
          status: { type: 'string', example: 'success' },
          data: { $ref: `#/components/schemas/${schemaName}` }
        }
      }
    }
  }
});

export const components: OpenApiRecord = {
  securitySchemes: {
    bearerAuth: {
      type: 'http',
      scheme: 'bearer',
      bearerFormat: 'JWT',
      description:
        'Paste the JWT returned by `POST /api/v1/auth/login` or `POST /api/v1/auth/signup` (without the `Bearer ` prefix).'
    }
  },
  parameters: {
    AcceptLanguage: {
      name: 'Accept-Language',
      in: 'header',
      required: false,
      description: 'Preferred response locale (defaults to `ar`).',
      schema: { type: 'string', enum: ['ar', 'en'], default: 'en' }
    },
    LangQuery: {
      name: 'lang',
      in: 'query',
      required: false,
      description:
        'Overrides `Accept-Language`. Pass `all` on catalog GET routes to return raw `{ en, ar }` objects for admin forms.',
      schema: { type: 'string', enum: ['ar', 'en', 'all'] }
    },
    Page: {
      name: 'page',
      in: 'query',
      description: 'Page number (1-indexed).',
      schema: { type: 'integer', minimum: 1, default: 1 }
    },
    Limit: {
      name: 'limit',
      in: 'query',
      description: 'Items per page (max `100`, default `5`).',
      schema: { type: 'integer', minimum: 1, maximum: 100, default: 5 }
    },
    Sort: {
      name: 'sort',
      in: 'query',
      description:
        'Comma-separated fields to sort by. Prefix with `-` for descending (e.g. `-createdAt,price`).',
      schema: { type: 'string', example: '-createdAt' }
    },
    Keyword: {
      name: 'keyword',
      in: 'query',
      description: 'Case-insensitive search across both `en` and `ar` fields.',
      schema: { type: 'string' }
    },
    Fields: {
      name: 'fields',
      in: 'query',
      description:
        'Comma-separated projection of fields to return (e.g. `title,price,imageCover`).',
      schema: { type: 'string' }
    },
    ResourceId: {
      name: 'id',
      in: 'path',
      required: true,
      description: 'MongoDB ObjectId of the resource.',
      schema: { type: 'string', example: '665f1a2b3c4d5e6f7a8b9c0d' }
    }
  },
  responses: {
    BadRequest: {
      description: 'Bad request, invalid ObjectId, or duplicate field value.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ErrorResponse' }
        }
      }
    },
    Unauthorized: {
      description: 'Missing, invalid, expired, or revoked JWT token.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ErrorResponse' },
          example: {
            status: 'fail',
            message: 'You are not logged in, please log in to access this route'
          }
        }
      }
    },
    Forbidden: {
      description: 'Authenticated user lacks permission for this action.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ErrorResponse' },
          example: {
            status: 'fail',
            message: 'You are not allowed to access this route'
          }
        }
      }
    },
    NotFound: {
      description: 'Requested document was not found.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ErrorResponse' }
        }
      }
    },
    ValidationError: {
      description: 'Zod request validation failed.',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ValidationErrorResponse' }
        }
      }
    },
    TooManyRequests: {
      description: 'Rate limit exceeded (try again after 15 minutes).',
      content: {
        'application/json': {
          schema: { $ref: '#/components/schemas/ErrorResponse' }
        }
      }
    },
    DeletedSuccess: {
      description: 'Document deleted successfully.',
      content: {
        'application/json': {
          schema: {
            type: 'object',
            properties: {
              status: { type: 'string', example: 'success' },
              message: {
                type: 'string',
                example: 'Resource deleted successfully'
              }
            }
          }
        }
      }
    }
  },
  schemas: {
    LocalizedText: {
      type: 'object',
      required: ['en', 'ar'],
      properties: {
        en: { type: 'string', example: 'Polos' },
        ar: { type: 'string', example: 'تيشيرتات بولو' }
      }
    },
    LocalizedOutput: {
      description:
        'Resolved string for the active locale (`ar` or `en`), or `{ en, ar }` object when `?lang=all` is supplied.',
      oneOf: [
        { type: 'string', example: 'Polos' },
        { $ref: '#/components/schemas/LocalizedText' }
      ]
    },
    Pagination: {
      type: 'object',
      properties: {
        page: { type: 'integer', example: 1 },
        per_page: { type: 'integer', example: 5 },
        total: { type: 'integer', example: 45 },
        totalPages: { type: 'integer', example: 9 },
        next: { type: 'integer', example: 2 },
        prev: { type: 'integer', example: 1 }
      }
    },
    ErrorResponse: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: ['fail', 'error'], example: 'fail' },
        message: { type: 'string', example: 'Something went wrong' }
      }
    },
    ValidationErrorResponse: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'fail' },
        message: { type: 'string', example: 'Validation failed' },
        errors: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              path: { type: 'string', example: 'email' },
              message: { type: 'string', example: 'Invalid email address' }
            }
          }
        }
      }
    },
    Address: {
      type: 'object',
      properties: {
        _id: { type: 'string', example: '665f1a2b3c4d5e6f7a8b9c10' },
        alias: { type: 'string', example: 'Home' },
        details: { type: 'string', example: '15 Zamalek St, Building 4' },
        phone: { type: 'string', example: '01012345678' },
        city: { type: 'string', example: 'Cairo' },
        postalCode: { type: 'string', example: '11211' }
      }
    },
    ShippingAddressInput: {
      type: 'object',
      required: ['details', 'phone', 'city'],
      properties: {
        details: {
          type: 'string',
          minLength: 5,
          maxLength: 200,
          example: '15 Zamalek St, Building 4, Apt 12'
        },
        phone: { type: 'string', example: '01012345678' },
        city: { type: 'string', minLength: 2, maxLength: 50, example: 'Cairo' },
        postalCode: {
          type: 'string',
          minLength: 3,
          maxLength: 15,
          example: '11211'
        }
      }
    },
    User: {
      type: 'object',
      properties: {
        _id: { type: 'string', example: '665f1a2b3c4d5e6f7a8b9c01' },
        name: { type: 'string', example: 'Omar Hassan' },
        slug: { type: 'string', example: 'omar-hassan' },
        email: { type: 'string', format: 'email', example: 'user@example.com' },
        phone: { type: 'string', example: '01012345678' },
        profileImage: { type: 'string', nullable: true },
        role: { type: 'string', enum: ['user', 'manager', 'admin'] },
        active: { type: 'boolean', example: true },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' }
      }
    },
    Category: {
      type: 'object',
      properties: {
        _id: { type: 'string' },
        name: { $ref: '#/components/schemas/LocalizedOutput' },
        slug: { type: 'string', example: 'tops-and-polos' },
        image: { type: 'string' },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' }
      }
    },
    SubCategory: {
      type: 'object',
      properties: {
        _id: { type: 'string' },
        name: { $ref: '#/components/schemas/LocalizedOutput' },
        slug: { type: 'string', example: 'pique-polos' },
        category: { type: 'string' },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' }
      }
    },
    Brand: {
      type: 'object',
      properties: {
        _id: { type: 'string' },
        name: { $ref: '#/components/schemas/LocalizedOutput' },
        slug: { type: 'string', example: 'laurel-club' },
        image: { type: 'string' },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' }
      }
    },
    Color: {
      type: 'object',
      properties: {
        _id: { type: 'string' },
        name: { $ref: '#/components/schemas/LocalizedOutput' },
        slug: { type: 'string', example: 'navy-blue' },
        hexCode: { type: 'string', example: '#001F3F' }
      }
    },
    Size: {
      type: 'object',
      properties: {
        _id: { type: 'string' },
        name: { type: 'string', example: 'L' }
      }
    },
    Product: {
      type: 'object',
      properties: {
        _id: { type: 'string' },
        title: { $ref: '#/components/schemas/LocalizedOutput' },
        slug: { type: 'string', example: 'twin-tipped-pique-polo' },
        description: { $ref: '#/components/schemas/LocalizedOutput' },
        stock: { type: 'integer', example: 35 },
        sold: { type: 'integer', example: 12 },
        price: { type: 'number', example: 1490 },
        priceAfterDiscount: { type: 'number', example: 1190, nullable: true },
        imageCover: { type: 'string' },
        images: { type: 'array', items: { type: 'string' } },
        category: { $ref: '#/components/schemas/Category' },
        subcategory: {
          type: 'array',
          items: { $ref: '#/components/schemas/SubCategory' }
        },
        brand: { $ref: '#/components/schemas/Brand' },
        colors: {
          type: 'array',
          items: { $ref: '#/components/schemas/Color' }
        },
        sizes: {
          type: 'array',
          items: { $ref: '#/components/schemas/Size' }
        },
        ratingsAvg: { type: 'number', minimum: 0, maximum: 5, example: 4.7 },
        ratingCount: { type: 'integer', example: 8 }
      }
    },
    Review: {
      type: 'object',
      properties: {
        _id: { type: 'string' },
        rating: { type: 'number', minimum: 1, maximum: 5, example: 5 },
        comment: {
          type: 'string',
          example: 'Great cotton quality and tailored fit.'
        },
        user: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            name: { type: 'string', example: 'Omar Hassan' }
          }
        },
        product: { type: 'string' },
        createdAt: { type: 'string', format: 'date-time' }
      }
    },
    Coupon: {
      type: 'object',
      properties: {
        _id: { type: 'string' },
        name: { type: 'string', example: 'CLUB10' },
        expire: {
          type: 'string',
          format: 'date-time',
          example: '2027-12-31T23:59:59.000Z'
        },
        discount: { type: 'number', minimum: 1, maximum: 100, example: 10 }
      }
    },
    CartItem: {
      type: 'object',
      properties: {
        _id: { type: 'string' },
        product: { $ref: '#/components/schemas/Product' },
        quantity: { type: 'integer', minimum: 1, example: 2 },
        color: { type: 'string', example: 'Navy' },
        size: { type: 'string', example: 'L' },
        price: { type: 'number', example: 1190 }
      }
    },
    Cart: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'success' },
        numOfCartItems: { type: 'integer', example: 1 },
        totalQuantity: { type: 'integer', example: 2 },
        data: {
          type: 'object',
          properties: {
            _id: { type: 'string' },
            user: { type: 'string' },
            cart_items: {
              type: 'array',
              items: { $ref: '#/components/schemas/CartItem' }
            },
            totalCartPrice: { type: 'number', example: 2380 },
            totalCartPriceAfterDiscount: { type: 'number', example: 2142 }
          }
        }
      }
    },
    Order: {
      type: 'object',
      properties: {
        _id: { type: 'string' },
        user: { $ref: '#/components/schemas/User' },
        cart_items: {
          type: 'array',
          items: { $ref: '#/components/schemas/CartItem' }
        },
        shippingAddress: { $ref: '#/components/schemas/ShippingAddressInput' },
        taxPrice: { type: 'number', example: 0 },
        shippingPrice: { type: 'number', example: 0 },
        totalOrderPrice: { type: 'number', example: 2142 },
        paymentMethodType: {
          type: 'string',
          enum: ['cash', 'card'],
          example: 'cash'
        },
        isPaid: { type: 'boolean', example: false },
        paidAt: { type: 'string', format: 'date-time', nullable: true },
        isDelivered: { type: 'boolean', example: false },
        deliveredAt: { type: 'string', format: 'date-time', nullable: true },
        createdAt: { type: 'string', format: 'date-time' }
      }
    }
  }
};
