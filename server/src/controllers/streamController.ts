import { Request, Response } from 'express';
import { addAdminClient, addPublicClient } from '../utils/sseManager.js';

export const streamPublicEvents = (req: Request, res: Response): void => {
  addPublicClient(req, res);
};

export const streamAdminEvents = (req: Request, res: Response): void => {
  addAdminClient(req, res);
};