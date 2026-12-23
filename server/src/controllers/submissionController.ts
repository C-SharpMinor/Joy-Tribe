import { Request, Response } from 'express';
import {
  Submission,
  SUBMISSION_TYPES,
  TOPIC_CATEGORIES,
  SubmissionType,
  TopicCategory,
} from '../models/submission.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const LIVE_TYPES: ReadonlyArray<SubmissionType> = [
  'live_question',
  'shoutout',
  'hot_take',
];

const sanitizeText = (value: unknown): string => {
  if (typeof value !== 'string') return '';
  // Trim and collapse excessive whitespace
  return value.trim().replace(/\s+/g, ' ');
};

export const createSubmission = asyncHandler(async (req: Request, res: Response) => {
  const { type, category, content, senderName, location, isAnonymous } = req.body ?? {};

  if (typeof type !== 'string' || !SUBMISSION_TYPES.includes(type as SubmissionType)) {
    throw new AppError(
      `Invalid submission type. Allowed types: ${SUBMISSION_TYPES.join(', ')}`,
      400
    );
  }

  const cleanContent = sanitizeText(content);
  if (!cleanContent) {
    throw new AppError('Message content is required', 400);
  }

  const isLive = LIVE_TYPES.includes(type as SubmissionType);
  const maxLength = isLive ? 280 : 500;
  if (cleanContent.length > maxLength) {
    throw new AppError(
      `Message cannot exceed ${maxLength} characters for ${type}`,
      400
    );
  }

  let validCategory: TopicCategory | undefined;
  if (category !== undefined && category !== '') {
    if (
      typeof category !== 'string' ||
      !TOPIC_CATEGORIES.includes(category as TopicCategory)
    ) {
      throw new AppError(
        `Invalid category. Allowed categories: ${TOPIC_CATEGORIES.join(', ')}`,
        400
      );
    }
    validCategory = category as TopicCategory;
  }

  const anonymousFlag = Boolean(isAnonymous);
  const cleanName = sanitizeText(senderName);
  const finalSenderName = anonymousFlag || !cleanName ? 'Anonymous' : cleanName;
  const cleanLocation = sanitizeText(location) || undefined;

  const submission = await Submission.create({
    type: type as SubmissionType,
    category: validCategory,
    content: cleanContent,
    senderName: finalSenderName,
    location: cleanLocation,
    isAnonymous: anonymousFlag,
    status: 'pending', // Always enforced server-side
  });

  res.status(201).json({
    success: true,
    data: submission,
  });
});

const ALL_STATUSES = ['pending', 'approved', 'read', 'rejected'] as const;
const MODERATION_STATUSES = ['approved', 'read', 'rejected'] as const;

export const getAdminSubmissions = asyncHandler(
  async (req: Request, res: Response) => {
    const { status } = req.query;
    const filter: Record<string, string> = {};

    if (status !== undefined) {
      if (
        typeof status !== 'string' ||
        !ALL_STATUSES.includes(status as (typeof ALL_STATUSES)[number])
      ) {
        throw new AppError(
          `Invalid status filter. Allowed values: ${ALL_STATUSES.join(', ')}`,
          400
        );
      }
      filter.status = status;
    }

    const submissions = await Submission.find(filter).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: submissions.length,
      data: submissions,
    });
  }
);

export const updateSubmissionStatus = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body ?? {};

    if (
      typeof status !== 'string' ||
      !MODERATION_STATUSES.includes(
        status as (typeof MODERATION_STATUSES)[number]
      )
    ) {
      throw new AppError(
        `Invalid status. Allowed values: ${MODERATION_STATUSES.join(', ')}`,
        400
      );
    }

    // returnDocument: 'after' returns the updated document (Mongoose 9 standard)
    const updated = await Submission.findByIdAndUpdate(
      id,
      { status },
      { returnDocument: 'after', runValidators: true }
    );

    if (!updated) {
      throw new AppError('Submission not found', 404);
    }

    res.status(200).json({
      success: true,
      data: updated,
    });
  }
);