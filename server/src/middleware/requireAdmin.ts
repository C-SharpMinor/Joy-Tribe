import { Request, Response, NextFunction } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { AppError } from '../utils/AppError.js';
import { getActiveTokenVersion } from '../utils/adminTokenVersion.js';

declare global {
  namespace Express {
    interface Request {
      admin?: { role: string };
    }
  }
}

export const requireAdmin = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError('Authentication required', 401));
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return next(new AppError('Authentication required', 401));
    }

    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret) {
      return next(new AppError('Server authentication is not configured', 500));
    }

    const decoded = jwt.verify(token, jwtSecret) as JwtPayload;
    if (!decoded || decoded.role !== 'admin') {
      return next(new AppError('Forbidden: admin access required', 403));
    }

    const activeVersion = await getActiveTokenVersion();
    const tokenVersion =
      typeof decoded.tokenVersion === 'number' ? decoded.tokenVersion : 1;
    if (tokenVersion !== activeVersion) {
      return next(new AppError('Session expired. Please sign in again.', 401));
    }

    req.admin = { role: decoded.role };
    next();
  } catch (err) {
    next(err);
  }
};