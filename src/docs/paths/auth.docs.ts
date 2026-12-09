import {
  bearerSecurity,
  idParam,
  langParams,
  listQueryParams,
  listResponse,
  singleResponse
} from '../components';
import { type OpenApiPaths } from '../types';

export const authPaths: OpenApiPaths = {
  '/': {
    get: {
      tags: ['Health'],
      summary: 'API health check',
      description:
        'Public endpoint that confirms the Express API is running (does not query MongoDB).',
      parameters: langParams,
      responses: {
        200: {
          description: 'API is online.',
          content: {
            'application/json': {
              example: {
                status: 'success',
                message: 'E-Commerce API is running',
                docs: '/api-docs'
              }
            }
          }
        }
      }
    }
  },
  '/api/v1/auth/signup': {
    post: {
      tags: ['Auth'],
      summary: 'Register a new user account',
      description:
        'Public endpoint protected by `authLimiter` (20 requests / 15 min per IP). Returns the sanitized user object and a JWT token.',
      parameters: langParams,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: [
                'name',
                'email',
                'phone',
                'password',
                'passwordConfirmation'
              ],
              properties: {
                name: {
                  type: 'string',
                  minLength: 3,
                  maxLength: 30,
                  example: 'Omar Hassan'
                },
                email: {
                  type: 'string',
                  format: 'email',
                  example: 'user@example.com'
                },
                phone: { type: 'string', example: '01012345678' },
                profileImage: { type: 'string' },
                password: {
                  type: 'string',
                  minLength: 8,
                  example: 'Password123'
                },
                passwordConfirmation: {
                  type: 'string',
                  example: 'Password123'
                }
              }
            }
          }
        }
      },
      responses: {
        201: {
          description: 'User registered successfully.',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  status: { type: 'string', example: 'success' },
                  data: { $ref: '#/components/schemas/User' },
                  token: { type: 'string' }
                }
              }
            }
          }
        },
        422: { $ref: '#/components/responses/ValidationError' },
        429: { $ref: '#/components/responses/TooManyRequests' }
      }
    }
  },
  '/api/v1/auth/login': {
    post: {
      tags: ['Auth'],
      summary: 'Authenticate user and retrieve JWT',
      description:
        'Public endpoint protected by `authLimiter`. Copy the returned `token` into the **Authorize** button at the top to test protected routes.',
      parameters: langParams,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email', 'password'],
              properties: {
                email: {
                  type: 'string',
                  format: 'email',
                  example: 'user@example.com'
                },
                password: {
                  type: 'string',
                  minLength: 8,
                  example: 'Password123'
                }
              }
            }
          }
        }
      },
      responses: {
        200: {
          description: 'Logged in successfully.',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  status: { type: 'string', example: 'success' },
                  data: { $ref: '#/components/schemas/User' },
                  token: { type: 'string' }
                }
              }
            }
          }
        },
        401: { $ref: '#/components/responses/Unauthorized' },
        422: { $ref: '#/components/responses/ValidationError' },
        429: { $ref: '#/components/responses/TooManyRequests' }
      }
    }
  },
  '/api/v1/auth/logout': {
    post: {
      tags: ['Auth'],
      summary: 'Log out current user',
      description:
        'Invalidates all JWT tokens issued before the logout timestamp (`logoutAt`).',
      security: bearerSecurity,
      parameters: langParams,
      responses: {
        200: { description: 'Logged out successfully.' },
        401: { $ref: '#/components/responses/Unauthorized' }
      }
    }
  },
  '/api/v1/auth/forgotpassword': {
    post: {
      tags: ['Auth'],
      summary: 'Request password reset code',
      description:
        'Sends a 6-digit hashed password reset code via SMTP email. Protected by `authLimiter`.',
      parameters: langParams,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email'],
              properties: {
                email: {
                  type: 'string',
                  format: 'email',
                  example: 'user@example.com'
                }
              }
            }
          }
        }
      },
      responses: {
        200: { description: 'Reset code sent to email.' },
        404: { $ref: '#/components/responses/NotFound' },
        422: { $ref: '#/components/responses/ValidationError' },
        429: { $ref: '#/components/responses/TooManyRequests' }
      }
    }
  },
  '/api/v1/auth/verifyResetPassword': {
    post: {
      tags: ['Auth'],
      summary: 'Verify 6-digit password reset code',
      description: 'Validates the reset code sent to the user email.',
      parameters: langParams,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email', 'resetCode'],
              properties: {
                email: {
                  type: 'string',
                  format: 'email',
                  example: 'user@example.com'
                },
                resetCode: { type: 'string', example: '123456' }
              }
            }
          }
        }
      },
      responses: {
        200: { description: 'Reset code verified.' },
        400: { $ref: '#/components/responses/BadRequest' },
        422: { $ref: '#/components/responses/ValidationError' },
        429: { $ref: '#/components/responses/TooManyRequests' }
      }
    }
  },
  '/api/v1/auth/resetPassword': {
    post: {
      tags: ['Auth'],
      summary: 'Set a new password after verification',
      description: 'Replaces the account password and returns a fresh JWT.',
      parameters: langParams,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['email', 'newPassword', 'passwordConfirmation'],
              properties: {
                email: {
                  type: 'string',
                  format: 'email',
                  example: 'user@example.com'
                },
                newPassword: {
                  type: 'string',
                  minLength: 8,
                  example: 'NewPassword123'
                },
                passwordConfirmation: {
                  type: 'string',
                  example: 'NewPassword123'
                }
              }
            }
          }
        }
      },
      responses: {
        200: { description: 'Password reset successfully.' },
        400: { $ref: '#/components/responses/BadRequest' },
        422: { $ref: '#/components/responses/ValidationError' },
        429: { $ref: '#/components/responses/TooManyRequests' }
      }
    }
  },
  '/api/v1/users/me': {
    get: {
      tags: ['Profile'],
      summary: 'Get logged-in user profile',
      security: bearerSecurity,
      parameters: langParams,
      responses: {
        200: singleResponse('User', 'Logged-in user profile.'),
        401: { $ref: '#/components/responses/Unauthorized' }
      }
    },
    put: {
      tags: ['Profile'],
      summary: 'Update logged-in user profile',
      description:
        'Updates `name`, `email`, `phone`, or uploads a new `profileImage` (`multipart/form-data`, max 5MB). Role cannot be changed here.',
      security: bearerSecurity,
      parameters: langParams,
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: {
              type: 'object',
              properties: {
                name: { type: 'string', minLength: 3, maxLength: 30 },
                email: { type: 'string', format: 'email' },
                phone: { type: 'string', example: '01012345678' },
                profileImage: { type: 'string', format: 'binary' }
              }
            }
          },
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                name: { type: 'string', example: 'Omar Hassan' },
                email: { type: 'string', format: 'email' },
                phone: { type: 'string', example: '01012345678' }
              }
            }
          }
        }
      },
      responses: {
        200: singleResponse('User', 'Profile updated.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    },
    delete: {
      tags: ['Profile'],
      summary: 'Deactivate logged-in user account',
      security: bearerSecurity,
      parameters: langParams,
      responses: {
        200: { description: 'Account deactivated successfully.' },
        401: { $ref: '#/components/responses/Unauthorized' }
      }
    }
  },
  '/api/v1/users/changepassword/me': {
    put: {
      tags: ['Profile'],
      summary: 'Change logged-in user password',
      security: bearerSecurity,
      parameters: langParams,
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['currentPassword', 'password', 'passwordConfirmation'],
              properties: {
                currentPassword: { type: 'string', example: 'Password123' },
                password: {
                  type: 'string',
                  minLength: 8,
                  example: 'NewPassword123'
                },
                passwordConfirmation: {
                  type: 'string',
                  example: 'NewPassword123'
                }
              }
            }
          }
        }
      },
      responses: {
        200: { description: 'Password updated successfully.' },
        401: { $ref: '#/components/responses/Unauthorized' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    }
  },
  '/api/v1/users': {
    get: {
      tags: ['Users'],
      summary: 'List all users (Admin / Manager)',
      security: bearerSecurity,
      parameters: listQueryParams,
      responses: {
        200: listResponse('User', 'Paginated list of users.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' }
      }
    },
    post: {
      tags: ['Users'],
      summary: 'Create a user (Admin only)',
      security: bearerSecurity,
      parameters: langParams,
      requestBody: {
        required: true,
        content: {
          'multipart/form-data': {
            schema: {
              type: 'object',
              required: [
                'name',
                'email',
                'phone',
                'password',
                'passwordConfirmation'
              ],
              properties: {
                name: { type: 'string', minLength: 3, maxLength: 30 },
                email: { type: 'string', format: 'email' },
                phone: { type: 'string', example: '01012345678' },
                role: {
                  type: 'string',
                  enum: ['user', 'manager', 'admin'],
                  default: 'user'
                },
                profileImage: { type: 'string', format: 'binary' },
                password: { type: 'string', minLength: 8 },
                passwordConfirmation: { type: 'string' }
              }
            }
          },
          'application/json': {
            schema: {
              type: 'object',
              required: [
                'name',
                'email',
                'phone',
                'password',
                'passwordConfirmation'
              ],
              properties: {
                name: { type: 'string', example: 'Karim Adel' },
                email: {
                  type: 'string',
                  format: 'email',
                  example: 'manager@example.com'
                },
                phone: { type: 'string', example: '01098765432' },
                role: { type: 'string', enum: ['user', 'manager', 'admin'] },
                password: { type: 'string', example: 'Password123' },
                passwordConfirmation: {
                  type: 'string',
                  example: 'Password123'
                }
              }
            }
          }
        }
      },
      responses: {
        201: singleResponse('User', 'User created.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    }
  },
  '/api/v1/users/{id}': {
    get: {
      tags: ['Users'],
      summary: 'Get user by ID (Admin / Manager)',
      security: bearerSecurity,
      parameters: [...langParams, idParam],
      responses: {
        200: singleResponse('User', 'User details.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' }
      }
    },
    put: {
      tags: ['Users'],
      summary: 'Update user by ID (Admin only)',
      security: bearerSecurity,
      parameters: [...langParams, idParam],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                email: { type: 'string', format: 'email' },
                phone: { type: 'string' },
                role: { type: 'string', enum: ['user', 'manager', 'admin'] },
                active: { type: 'boolean' }
              }
            }
          },
          'multipart/form-data': {
            schema: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                email: { type: 'string', format: 'email' },
                phone: { type: 'string' },
                role: { type: 'string', enum: ['user', 'manager', 'admin'] },
                active: { type: 'boolean' },
                profileImage: { type: 'string', format: 'binary' }
              }
            }
          }
        }
      },
      responses: {
        200: singleResponse('User', 'User updated.'),
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    },
    delete: {
      tags: ['Users'],
      summary: 'Delete user by ID (Admin only)',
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
  '/api/v1/users/changepassword/{id}': {
    put: {
      tags: ['Users'],
      summary: 'Change a user password by ID (Admin only)',
      security: bearerSecurity,
      parameters: [...langParams, idParam],
      requestBody: {
        required: true,
        content: {
          'application/json': {
            schema: {
              type: 'object',
              required: ['currentPassword', 'password', 'passwordConfirmation'],
              properties: {
                currentPassword: { type: 'string' },
                password: { type: 'string', minLength: 8 },
                passwordConfirmation: { type: 'string' }
              }
            }
          }
        }
      },
      responses: {
        200: { description: 'User password changed.' },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        422: { $ref: '#/components/responses/ValidationError' }
      }
    }
  },
  '/api/v1/users/logout/{id}': {
    post: {
      tags: ['Users'],
      summary: 'Force logout a user by ID (Admin only)',
      description: 'Revokes active JWT tokens for the specified user.',
      security: bearerSecurity,
      parameters: [...langParams, idParam],
      responses: {
        200: { description: 'User logged out.' },
        401: { $ref: '#/components/responses/Unauthorized' },
        403: { $ref: '#/components/responses/Forbidden' },
        404: { $ref: '#/components/responses/NotFound' }
      }
    }
  }
};
