import {
  bearerSecurity,
  idParam,
  langParams,
  listQueryParams,
  listResponse,
  singleResponse
} from '../components';
import { type OpenApiPaths, type OpenApiRecord } from '../types';

const productIdParam: OpenApiRecord = {
  name: 'productId',
  in: 'path',
  required: true,
  description: 'Product MongoDB ObjectId.',
  schema: { type: 'string', example: '665f1a2b3c4d5e6f7a8b9c0d' }
};

const addressIdParam: OpenApiRecord = {
  name: 'addressId',
  in: 'path',
  required: true,
  description: 'Embedded address ObjectId.',
  schema: { type: 'string', example: '665f1a2b3c4d5e6f7a8b9c10' }
};

const cartItemIdParam: OpenApiRecord = {
  name: 'cartItemId',
  in: 'path',
  required: true,
  description: 'Cart line-item ObjectId.',
  schema: { type: 'string', example: '665f1a2b3c4d5e6f7a8b9c20' }
};

const cartOkResponse = {
  description: 'Populated shopping cart with item counts and totals.',
  content: {
    'application/json': {
      schema: { $ref: '#/components/schemas/Cart' }
    }
  }
};

export const commercePaths: OpenApiPaths = {
  '/api/v1/reviews': {
    get: {
      tags: ['Reviews'],
      summary: 'List all reviews',
      parameters: listQueryParams,
      responses: {
        200: listResponse('Review', 'Paginated list of reviews.')
      }
    },
    post: {
      tags: ['Reviews'],
      summary: 'Create a product review (1 review per user per product)',
      description:
        'Automatically recalculates the parent product `ratingsAvg` and `ratingCount`.',
      security: bearerSecurity,
      parameters: langParams,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['product', 'rating', 'comment'],
              properties: {
                product: {
                  type: 'string',
                  example: '665f1a2b3c4d5e6f7a8b9c0d'
                },
                rating: { type: 'number', minimum: 1, maximum: 5, example: 5 },
                comment: {
                  type: 'string',
                  example: 'Excellent fabric and true-to-size fit.'
                }
              }
            }
          }
        }
      },
      responses: {
        201: singleResponse('Review', 'Review created.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    }
  },
  '/api/v1/reviews/{id}': {
    get: {
      tags: ['Reviews'],
      summary: 'Get review by ID',
      parameters: [...langParams, idParam],
      responses: {
        200: singleResponse('Review', 'Review details.'),
        404: { $ref: '#/components/responses/NotFound' }
      }
    },
    put: {
      tags: ['Reviews'],
      summary: 'Update own review',
      description: 'Only the review owner can update it.',
      security: bearerSecurity,
      parameters: [...langParams, idParam],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                rating: { type: 'number', minimum: 1, maximum: 5, example: 4 },
                comment: { type: 'string', example: 'Updated review comment.' }
              }
            }
          }
        }
      },
      responses: {
        200: singleResponse('Review', 'Review updated.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    },
    delete: {
      tags: ['Reviews'],
      summary: 'Delete own review',
      description:
        'Only the review owner can delete it. Recalculates product ratings (resets to `0` if none remain).',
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
  '/api/v1/products/{productId}/reviews': {
    get: {
      tags: ['Reviews'],
      summary: 'List reviews for a specific product',
      parameters: [...listQueryParams, productIdParam],
      responses: {
        200: listResponse('Review', 'Reviews belonging to the product.')
      }
    },
    post: {
      tags: ['Reviews'],
      summary: 'Create a review on a specific product',
      security: bearerSecurity,
      parameters: [...langParams, productIdParam],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['rating', 'comment'],
              properties: {
                rating: { type: 'number', minimum: 1, maximum: 5, example: 5 },
                comment: { type: 'string', example: 'Great stitch quality.' }
              }
            }
          }
        }
      },
      responses: {
        201: singleResponse('Review', 'Review created.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    }
  },
  '/api/v1/wishlist': {
    get: {
      tags: ['Wishlist'],
      summary: 'Get logged-in user wishlist (User only)',
      security: bearerSecurity,
      parameters: langParams,
      responses: {
        200: { description: 'List of wishlisted products.' },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' }
      }
    },
    delete: {
      tags: ['Wishlist'],
      summary: 'Clear entire wishlist (User only)',
      security: bearerSecurity,
      parameters: langParams,
      responses: {
        200: { description: 'Wishlist cleared.' },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' }
      }
    }
  },
  '/api/v1/wishlist/{productId}': {
    post: {
      tags: ['Wishlist'],
      summary: 'Toggle product in wishlist (User only)',
      description:
        'Atomically adds the product via `$addToSet` or removes it via `$pull`.',
      security: bearerSecurity,
      parameters: [...langParams, productIdParam],
      responses: {
        200: { description: 'Wishlist updated.' },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' }
      }
    }
  },
  '/api/v1/addresses': {
    get: {
      tags: ['Addresses'],
      summary: 'List saved addresses (User only)',
      security: bearerSecurity,
      parameters: langParams,
      responses: {
        200: {
          description: 'User saved addresses.',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  status: { type: 'string', example: 'success' },
                  results: { type: 'integer', example: 2 },
                  data: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/Address' }
                  }
                }
              }
            }
          }
        },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' }
      }
    },
    post: {
      tags: ['Addresses'],
      summary: 'Add a shipping address (User only)',
      security: bearerSecurity,
      parameters: langParams,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['alias', 'details', 'phone', 'city'],
              properties: {
                alias: {
                  type: 'string',
                  minLength: 2,
                  maxLength: 50,
                  example: 'Home'
                },
                details: {
                  type: 'string',
                  minLength: 5,
                  maxLength: 200,
                  example: '15 Zamalek St, Building 4'
                },
                phone: { type: 'string', example: '01012345678' },
                city: { type: 'string', example: 'Cairo' },
                postalCode: { type: 'string', example: '11211' }
              }
            }
          }
        }
      },
      responses: {
        201: { description: 'Address added successfully.' },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    },
    delete: {
      tags: ['Addresses'],
      summary: 'Clear all saved addresses (User only)',
      security: bearerSecurity,
      parameters: langParams,
      responses: {
        200: { description: 'All addresses cleared.' },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' }
      }
    }
  },
  '/api/v1/addresses/{addressId}': {
    get: {
      tags: ['Addresses'],
      summary: 'Get a single saved address (User only)',
      security: bearerSecurity,
      parameters: [...langParams, addressIdParam],
      responses: {
        200: singleResponse('Address', 'Address details.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        404: { $ref: '#/components/responses/NotFound' }
      }
    },
    delete: {
      tags: ['Addresses'],
      summary: 'Remove a saved address (User only)',
      security: bearerSecurity,
      parameters: [...langParams, addressIdParam],
      responses: {
        200: { description: 'Address removed.' },
        401: { $ref: '#/components/responses/Unauthorized' },
        404: { $ref: '#/components/responses/NotFound' }
      }
    }
  },
  '/api/v1/coupons': {
    get: {
      tags: ['Coupons'],
      summary: 'List all coupons (Admin / Manager)',
      security: bearerSecurity,
      parameters: listQueryParams,
      responses: {
        200: listResponse('Coupon', 'Paginated list of coupons.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' }
      }
    },
    post: {
      tags: ['Coupons'],
      summary: 'Create a coupon (Admin / Manager)',
      security: bearerSecurity,
      parameters: langParams,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['name', 'expire', 'discount'],
              properties: {
                name: {
                  type: 'string',
                  description: 'Stored as unique uppercase code.',
                  example: 'SUMMER15'
                },
                expire: {
                  type: 'string',
                  format: 'date-time',
                  description: 'Must be a future date.',
                  example: '2027-12-31T23:59:59.000Z'
                },
                discount: {
                  type: 'number',
                  minimum: 1,
                  maximum: 100,
                  example: 15
                }
              }
            }
          }
        }
      },
      responses: {
        201: singleResponse('Coupon', 'Coupon created.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    }
  },
  '/api/v1/coupons/{id}': {
    get: {
      tags: ['Coupons'],
      summary: 'Get coupon by ID (Admin / Manager)',
      security: bearerSecurity,
      parameters: [...langParams, idParam],
      responses: {
        200: singleResponse('Coupon', 'Coupon details.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' }
      }
    },
    put: {
      tags: ['Coupons'],
      summary: 'Update coupon by ID (Admin / Manager)',
      security: bearerSecurity,
      parameters: [...langParams, idParam],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                name: { type: 'string', example: 'WINTER20' },
                expire: { type: 'string', format: 'date-time' },
                discount: { type: 'number', minimum: 1, maximum: 100 }
              }
            }
          }
        }
      },
      responses: {
        200: singleResponse('Coupon', 'Coupon updated.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    },
    delete: {
      tags: ['Coupons'],
      summary: 'Delete coupon by ID (Admin / Manager)',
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
  '/api/v1/cart': {
    get: {
      tags: ['Cart'],
      summary: 'Get logged-in user cart (User only)',
      description: 'Returns `200 OK` even when the cart is empty.',
      security: bearerSecurity,
      parameters: langParams,
      responses: {
        200: cartOkResponse,
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' }
      }
    },
    post: {
      tags: ['Cart'],
      summary: 'Add product to cart (User only)',
      security: bearerSecurity,
      parameters: langParams,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['product'],
              properties: {
                product: {
                  type: 'string',
                  example: '665f1a2b3c4d5e6f7a8b9c0d'
                },
                color: { type: 'string', example: 'Navy' },
                size: { type: 'string', example: 'L' },
                quantity: { type: 'integer', minimum: 1, default: 1 }
              }
            }
          }
        }
      },
      responses: {
        200: cartOkResponse,
        400: { $ref: '#/components/responses/BadRequest' },
        401: { $ref: '#/components/responses/Unauthorized' },
        404: { $ref: '#/components/responses/NotFound' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    },
    delete: {
      tags: ['Cart'],
      summary: 'Clear entire cart (User only)',
      security: bearerSecurity,
      parameters: langParams,
      responses: {
        200: { description: 'Cart cleared.' },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' }
      }
    }
  },
  '/api/v1/cart/count': {
    get: {
      tags: ['Cart'],
      summary: 'Get lightweight cart item count (User only)',
      description: 'Optimized endpoint for navbar cart badges.',
      security: bearerSecurity,
      responses: {
        200: {
          description: 'Cart item and total unit counts.',
          content: {
            'application/json': {
              example: {
                status: 'success',
                numOfCartItems: 2,
                totalQuantity: 3
              }
            }
          }
        },
        401: { $ref: '#/components/responses/Unauthorized' }
      }
    }
  },
  '/api/v1/cart/apply-coupon': {
    put: {
      tags: ['Cart'],
      summary: 'Apply a discount coupon to cart (User only)',
      security: bearerSecurity,
      parameters: langParams,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['coupon'],
              properties: {
                coupon: { type: 'string', example: 'CLUB10' }
              }
            }
          }
        }
      },
      responses: {
        200: cartOkResponse,
        400: { $ref: '#/components/responses/BadRequest' },
        401: { $ref: '#/components/responses/Unauthorized' },
        404: { $ref: '#/components/responses/NotFound' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    }
  },
  '/api/v1/cart/{cartItemId}': {
    put: {
      tags: ['Cart'],
      summary: 'Update cart item quantity (User only)',
      security: bearerSecurity,
      parameters: [...langParams, cartItemIdParam],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['quantity'],
              properties: {
                quantity: { type: 'integer', minimum: 1, example: 3 }
              }
            }
          }
        }
      },
      responses: {
        200: cartOkResponse,
        400: { $ref: '#/components/responses/BadRequest' },
        401: { $ref: '#/components/responses/Unauthorized' },
        404: { $ref: '#/components/responses/NotFound' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    },
    delete: {
      tags: ['Cart'],
      summary: 'Remove a single item from cart (User only)',
      security: bearerSecurity,
      parameters: [...langParams, cartItemIdParam],
      responses: {
        200: cartOkResponse,
        401: { $ref: '#/components/responses/Unauthorized' },
        404: { $ref: '#/components/responses/NotFound' }
      }
    }
  },
  '/api/v1/orders': {
    get: {
      tags: ['Orders'],
      summary: 'List orders (own orders for User; all for Admin / Manager)',
      security: bearerSecurity,
      parameters: listQueryParams,
      responses: {
        200: listResponse('Order', 'Paginated list of orders.'),
        401: { $ref: '#/components/responses/Unauthorized' }
      }
    },
    post: {
      tags: ['Orders'],
      summary: 'Create a cash-on-delivery order from cart (User only)',
      description:
        'Creates an order using the logged-in user cart, updates product `stock` and `sold` via `bulkWrite`, and clears the cart.',
      security: bearerSecurity,
      parameters: langParams,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['shippingAddress'],
              properties: {
                shippingAddress: {
                  $ref: '#/components/schemas/ShippingAddressInput'
                }
              }
            }
          }
        }
      },
      responses: {
        201: singleResponse('Order', 'Cash order created successfully.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    }
  },
  '/api/v1/orders/checkout': {
    post: {
      tags: ['Orders'],
      summary: 'Create Stripe Checkout session (User only)',
      description:
        'Creates a hosted **Stripe Checkout** payment session in `EGP` (Test Mode) for the logged-in user cart. Completed payments fulfill orders automatically via `POST /webhook`.',
      security: bearerSecurity,
      parameters: langParams,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['shippingAddress'],
              properties: {
                shippingAddress: {
                  $ref: '#/components/schemas/ShippingAddressInput'
                }
              }
            }
          }
        }
      },
      responses: {
        200: {
          description: 'Stripe Checkout session created.',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  status: { type: 'string', example: 'success' },
                  session: { type: 'object' }
                }
              }
            }
          }
        },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    }
  },
  '/api/v1/orders/{id}': {
    get: {
      tags: ['Orders'],
      summary: 'Get order by ID (own order for User; any for Admin / Manager)',
      security: bearerSecurity,
      parameters: [...langParams, idParam],
      responses: {
        200: singleResponse('Order', 'Order details.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        404: { $ref: '#/components/responses/NotFound' }
      }
    }
  },
  '/api/v1/orders/{id}/paid': {
    put: {
      tags: ['Orders'],
      summary: 'Mark order as paid (Admin / Manager)',
      description: 'Sets `isPaid = true` and `paidAt`. Returns `400` if paid.',
      security: bearerSecurity,
      parameters: [...langParams, idParam],
      responses: {
        200: singleResponse('Order', 'Order marked as paid.'),
        400: { $ref: '#/components/responses/BadRequest' },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' }
      }
    }
  },
  '/api/v1/orders/{id}/delivered': {
    put: {
      tags: ['Orders'],
      summary: 'Mark order as delivered (Admin / Manager)',
      description:
        'Sets `isDelivered = true` and `deliveredAt`. Returns `400` if already delivered.',
      security: bearerSecurity,
      parameters: [...langParams, idParam],
      responses: {
        200: singleResponse('Order', 'Order marked as delivered.'),
        400: { $ref: '#/components/responses/BadRequest' },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' }
      }
    }
  },
  '/webhook': {
    post: {
      tags: ['Orders'],
      summary: 'Stripe Checkout webhook receiver',
      description:
        'Server-to-server endpoint called directly by Stripe on `checkout.session.completed`. Requires raw JSON payload and a valid `stripe-signature` header.',
      parameters: [
        {
          name: 'stripe-signature',
          in: 'header',
          required: true,
          description: 'Stripe HMAC webhook signature header.',
          schema: { type: 'string' }
        }
      ],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: { type: 'object' }
          }
        }
      },
      responses: {
        200: {
          description: 'Webhook received and processed.',
          content: {
            'application/json': {
              example: { received: true }
            }
          }
        },
        400: { description: 'Missing or invalid Stripe signature.' }
      }
    }
  }
};
