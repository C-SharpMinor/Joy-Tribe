import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { AdminConfig } from '../models/adminConfig.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  getActiveTokenVersion,
  setCachedTokenVersion,
} from '../utils/adminTokenVersion.js';
import { closeAdminClients } from '../utils/sseManager.js';

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 72; // bcrypt's maximum effective byte length

async function getActiveAdminPasswordHash(): Promise<string> {
  const stored = await AdminConfig.findOne({ key: 'admin' });
  if (stored?.passwordHash) {
    return stored.passwordHash;
  }

  const envHash = process.env.ADMIN_PASSWORD_HASH;
  if (!envHash) {
    throw new AppError('Admin authentication is not configured', 500);
  }

  return envHash;
}

export const loginAdmin = asyncHandler(async (req: Request, res: Response) => {
  const { password } = req.body ?? {};

  if (typeof password !== 'string' || !password.trim()) {
    throw new AppError('Password is required', 400);
  }

  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    throw new AppError('Admin authentication is not configured', 500);
  }

  const activeHash = await getActiveAdminPasswordHash();
  const isMatch = await bcrypt.compare(password, activeHash);
  if (!isMatch) {
    throw new AppError('Invalid credentials', 401);
  }

  const tokenVersion = await getActiveTokenVersion();
  const expiresIn = (process.env.JWT_EXPIRES_IN ||
    '12h') as jwt.SignOptions['expiresIn'];

  const token = jwt.sign({ role: 'admin', tokenVersion }, jwtSecret, {
    expiresIn,
  });

  res.status(200).json({
    success: true,
    token,
  });
});

export const changeAdminPassword = asyncHandler(
  async (req: Request, res: Response) => {
    const { currentPassword, newPassword } = req.body ?? {};

    if (typeof currentPassword !== 'string' || !currentPassword.trim()) {
      throw new AppError('Current password is required', 400);
    }

    if (typeof newPassword !== 'string' || !newPassword.trim()) {
      throw new AppError('New password is required', 400);
    }

    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      throw new AppError(
        `New password must be at least ${MIN_PASSWORD_LENGTH} characters`,
        400
      );
    }

    if (newPassword.length > MAX_PASSWORD_LENGTH) {
      throw new AppError(
        `New password cannot exceed ${MAX_PASSWORD_LENGTH} characters`,
        400
      );
    }

    if (newPassword === currentPassword) {
      throw new AppError(
        'New password must be different from your current password',
        400
      );
    }

    const activeHash = await getActiveAdminPasswordHash();
    const isMatch = await bcrypt.compare(currentPassword, activeHash);
    if (!isMatch) {
      // Return 400 (not 401) so the client distinguishes mistyped input from an expired session JWT
      throw new AppError('Current password is incorrect', 400);
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    const currentVersion = await getActiveTokenVersion();
    const nextVersion = currentVersion + 1;

    await AdminConfig.findOneAndUpdate(
      { key: 'admin' },
      { $set: { passwordHash: newHash, tokenVersion: nextVersion } },
      { upsert: true, returnDocument: 'after' }
    );

    // Immediately invalidate all previously issued admin JWTs and open admin SSE sessions
    setCachedTokenVersion(nextVersion);
    closeAdminClients();

    res.status(200).json({
      success: true,
      message:
        'Password updated successfully. Please sign in with your new password.',
    });
  }
);