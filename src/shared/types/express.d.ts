declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: import('../../modules/users/user.model').IUser;
    }

    interface Locals {
      filterObject?: Record<string, any>;
    }
  }
}

export {};
