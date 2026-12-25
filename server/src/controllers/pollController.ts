import { Request, Response } from 'express';
import mongoose from 'mongoose';
import { Poll } from '../models/poll.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { broadcastPublic } from '../utils/sseManager.js';

export const getActivePoll = asyncHandler(
    async (_req: Request, res: Response) => {
      const activePolls = await Poll.find({ isActive: true }).sort({
        createdAt: -1,
      });
  
      res.status(200).json({
        success: true,
        data: activePolls, // [] when no polls are live
      });
    }
  );

export const voteOnPoll = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { optionId } = req.body ?? {};

  if (typeof id !== 'string' || !mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid poll ID', 400);
  }

  if (typeof optionId !== 'string' || !mongoose.isValidObjectId(optionId)) {
    throw new AppError('Valid optionId is required', 400);
  }

  const updatedPoll = await Poll.findOneAndUpdate(
    { _id: id, isActive: true, 'options._id': optionId },
    { $inc: { 'options.$.votes': 1 } },
    { returnDocument: 'after' }
  );

  if (!updatedPoll) {
    const existingPoll = await Poll.findById(id);
    if (!existingPoll) {
      throw new AppError('Poll not found', 404);
    }
    if (!existingPoll.isActive) {
      throw new AppError('This poll is currently closed', 400);
    }
    throw new AppError('Option not found in this poll', 400);
  }

  broadcastPublic('poll:updated', updatedPoll);
  
  res.status(200).json({
    success: true,
    data: updatedPoll,
  });
});

export const createPoll = asyncHandler(async (req: Request, res: Response) => {
  const { question, options } = req.body ?? {};

  if (typeof question !== 'string' || !question.trim()) {
    throw new AppError('Poll question is required', 400);
  }

  const trimmedQuestion = question.trim();
  if (trimmedQuestion.length > 160) {
    throw new AppError('Poll question cannot exceed 160 characters', 400);
  }

  if (!Array.isArray(options) || options.length < 2 || options.length > 4) {
    throw new AppError('A poll must have between 2 and 4 options', 400);
  }

  const cleanedLabels: string[] = [];
  for (const opt of options) {
    if (typeof opt !== 'string' || !opt.trim()) {
      throw new AppError('Each poll option must be a non-empty string', 400);
    }
    const label = opt.trim();
    if (label.length > 80) {
      throw new AppError('Option label cannot exceed 80 characters', 400);
    }
    cleanedLabels.push(label);
  }

  const uniqueCount = new Set(cleanedLabels.map((l) => l.toLowerCase())).size;
  if (uniqueCount !== cleanedLabels.length) {
    throw new AppError('Poll options must be unique', 400);
  }

  const poll = await Poll.create({
    question: trimmedQuestion,
    options: cleanedLabels.map((label) => ({ label, votes: 0 })),
    isActive: false,
  });

  res.status(201).json({
    success: true,
    data: poll,
  });
});

export const getAdminPolls = asyncHandler(
  async (_req: Request, res: Response) => {
    const polls = await Poll.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: polls.length,
      data: polls,
    });
  }
);

export const activatePoll = asyncHandler(
    async (req: Request, res: Response) => {
      const { id } = req.params;
  
      if (typeof id !== 'string' || !mongoose.isValidObjectId(id)) {
        throw new AppError('Invalid poll ID', 400);
      }
  
      const targetPoll = await Poll.findById(id);
      if (!targetPoll) {
        throw new AppError('Poll not found', 404);
      }
  
      if (!targetPoll.isActive) {
        targetPoll.isActive = true;
        await targetPoll.save();
      }
  
      broadcastPublic('poll:activated', targetPoll);
  
      res.status(200).json({
        success: true,
        data: targetPoll,
      });
    }
  );

export const closePoll = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  if (typeof id !== 'string' || !mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid poll ID', 400);
  }

  const closedPoll = await Poll.findByIdAndUpdate(
    id,
    { isActive: false },
    { returnDocument: 'after' }
  );

  if (!closedPoll) {
    throw new AppError('Poll not found', 404);
  }

  broadcastPublic('poll:closed', closedPoll);

  res.status(200).json({
    success: true,
    data: closedPoll,
  });
});

export const deletePoll = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  if (typeof id !== 'string' || !mongoose.isValidObjectId(id)) {
    throw new AppError('Invalid poll ID', 400);
  }

  const deletedPoll = await Poll.findByIdAndDelete(id);

  if (!deletedPoll) {
    throw new AppError('Poll not found', 404);
  }

  // If the deleted poll was live, tell public viewer screens to drop it immediately.
  if (deletedPoll.isActive) {
    broadcastPublic('poll:closed', deletedPoll);
  }

  broadcastPublic('poll:deleted', { _id: deletedPoll._id });

  res.status(200).json({
    success: true,
    data: deletedPoll,
  });
});