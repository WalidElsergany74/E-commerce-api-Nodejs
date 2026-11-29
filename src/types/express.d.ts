declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Locals {
      filterObject?: Record<string, any>;
    }
  }
}

export {};
