import mongoose, { Document, Schema } from 'mongoose';

export const SUBMISSION_TYPES = [
  'live_question',
  'shoutout',
  'hot_take',
  'topic_idea',
  'browns_couch',
] as const;

export const TOPIC_CATEGORIES = [
  'Marriage',
  'Culture',
  'Parenting',
  'Career',
  'Other',
] as const;

export const SUBMISSION_STATUSES = [
  'pending',
  'approved',
  'read',
  'rejected',
] as const;

export type SubmissionType = (typeof SUBMISSION_TYPES)[number];
export type TopicCategory = (typeof TOPIC_CATEGORIES)[number];
export type SubmissionStatus = (typeof SUBMISSION_STATUSES)[number];

export interface ISubmission extends Document {
  type: SubmissionType;
  category?: TopicCategory;
  content: string;
  senderName: string;
  location?: string;
  isAnonymous: boolean;
  status: SubmissionStatus;
  createdAt: Date;
  updatedAt: Date;
}

const submissionSchema = new Schema<ISubmission>(
  {
    type: {
      type: String,
      enum: SUBMISSION_TYPES,
      required: [true, 'Submission type is required'],
    },
    category: {
      type: String,
      enum: TOPIC_CATEGORIES,
    },
    content: {
      type: String,
      required: [true, 'Message content is required'],
      trim: true,
      maxlength: [500, 'Message cannot exceed 500 characters'],
    },
    senderName: {
      type: String,
      trim: true,
      maxlength: [60, 'Name cannot exceed 60 characters'],
      default: 'Anonymous',
    },
    location: {
      type: String,
      trim: true,
      maxlength: [80, 'Location cannot exceed 80 characters'],
    },
    isAnonymous: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: SUBMISSION_STATUSES,
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

submissionSchema.index({ createdAt: -1 });

export const Submission = mongoose.model<ISubmission>('Submission', submissionSchema);