import { Request, Response } from 'express';
import mongoose from 'mongoose';
import {
  Submission,
  SUBMISSION_TYPES,
  TOPIC_CATEGORIES,
  SubmissionType,
  TopicCategory,
} from '../models/submission.js';
import { AppError } from '../utils/AppError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { broadcastAdmin } from '../utils/sseManager.js';

interface TopicGroupResult {
  category: string;
  count: number;
  submissions: Array<{
    _id: string;
    type: string;
    content: string;
    senderName: string;
    location?: string;
    isAnonymous: boolean;
    status: string;
    createdAt: Date;
  }>;
}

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

  broadcastAdmin('submission:created', submission);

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

    if (typeof id !== 'string' || !mongoose.isValidObjectId(id)) {
      throw new AppError('Invalid submission ID', 400);
    }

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

    broadcastAdmin('submission:updated', updated);

    res.status(200).json({
      success: true,
      data: updated,
    });
  }
);

export const deleteSubmission = asyncHandler(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    if (typeof id !== 'string' || !mongoose.isValidObjectId(id)) {
      throw new AppError('Invalid submission ID', 400);
    }

    const deleted = await Submission.findByIdAndDelete(id);

    if (!deleted) {
      throw new AppError('Submission not found', 404);
    }

    broadcastAdmin('submission:deleted', { _id: deleted._id });

    res.status(200).json({
      success: true,
      data: deleted,
    });
  }
);

export const getTopicsSummary = asyncHandler(
  async (_req: Request, res: Response) => {
    const grouped = await Submission.aggregate<TopicGroupResult>([
      {
        $match: {
          type: { $in: ['topic_idea', 'browns_couch'] },
          status: 'approved',
        },
      },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: { $ifNull: ['$category', 'Other'] },
          count: { $sum: 1 },
          submissions: {
            $push: {
              _id: '$_id',
              type: '$type',
              content: '$content',
              senderName: {
                $cond: ['$isAnonymous', 'Anonymous', '$senderName'],
              },
              location: '$location',
              isAnonymous: '$isAnonymous',
              status: '$status',
              createdAt: '$createdAt',
            },
          },
        },
      },
      {
        $project: {
          _id: 0,
          category: '$_id',
          count: 1,
          submissions: 1,
        },
      },
    ]);

    // Map onto TOPIC_CATEGORIES so all 5 cards always appear (even with 0 submissions)
    const groupedByCategory = new Map(
      grouped.map((group) => [group.category, group])
    );

    const summary = TOPIC_CATEGORIES.map((category) => {
      const existing = groupedByCategory.get(category);
      return (
        existing ?? {
          category,
          count: 0,
          submissions: [],
        }
      );
    });

    const total = summary.reduce((sum, item) => sum + item.count, 0);

    res.status(200).json({
      success: true,
      total,
      data: summary,
    });
  }
);