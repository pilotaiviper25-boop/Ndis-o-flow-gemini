import { Request, Response, NextFunction } from 'express';

export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  // Mock Auth Bypass for non-Firebase mode
  (req as any).user = {
    userId: 'mock-user-id',
    tenantId: 'default-tenant',
    role: 'admin',
    email: 'admin@example.com'
  };
  next();
};
