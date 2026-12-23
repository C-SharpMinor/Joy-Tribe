import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const loginAdmin = asyncHandler(async (req: Request, res: Response) => {
  const { password } = req.body ?? {};

  if (typeof password !== 'string' || !password.trim()) {
    throw new AppError('Password is required', 400);
  }

  const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;
  const jwtSecret = process.env.JWT_SECRET;

  if (!adminPasswordHash || !jwtSecret) {
    throw new AppError('Admin authentication is not configured', 500);
  }

  const isMatch = await bcrypt.compare(password, adminPasswordHash);
  if (!isMatch) {
    throw new AppError('Invalid credentials', 401);
  }

  const expiresIn = (process.env.JWT_EXPIRES_IN ||
    '12h') as jwt.SignOptions['expiresIn'];

  const token = jwt.sign({ role: 'admin' }, jwtSecret, { expiresIn });

  res.status(200).json({
    success: true,
    token,
  });
});