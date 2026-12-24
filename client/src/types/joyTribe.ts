export type LiveSubmissionType = 'live_question' | 'shoutout' | 'hot_take';
export type AsyncSubmissionType = 'topic_idea' | 'browns_couch';
export type SubmissionType = LiveSubmissionType | AsyncSubmissionType;

export const TOPIC_CATEGORIES = [
  'Marriage',
  'Culture',
  'Parenting',
  'Career',
  'Other',
] as const;

export type TopicCategory = (typeof TOPIC_CATEGORIES)[number];

export type SubmissionStatus = 'pending' | 'approved' | 'read' | 'rejected';
export type ModerationStatus = 'approved' | 'read' | 'rejected';

export interface PollOption {
  _id: string;
  label: string;
  votes: number;
}

export interface Poll {
  _id: string;
  question: string;
  options: PollOption[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePollPayload {
  question: string;
  options: string[];
}

export interface CreateSubmissionPayload {
  type: SubmissionType;
  category?: TopicCategory;
  content: string;
  senderName?: string;
  location?: string;
  isAnonymous: boolean;
}

export interface Submission {
  _id: string;
  type: SubmissionType;
  category?: TopicCategory;
  content: string;
  senderName: string;
  location?: string;
  isAnonymous: boolean;
  status: SubmissionStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
  count?: number;
}

export interface ApiErrorResponse {
  success: false;
  message?: string;
}

export interface TopicSubmissionItem {
    _id: string;
    type: AsyncSubmissionType;
    content: string;
    senderName: string;
    location?: string;
    isAnonymous: boolean;
    status: SubmissionStatus;
    createdAt: string;
  }
  
  export interface TopicCategorySummary {
    category: TopicCategory;
    count: number;
    submissions: TopicSubmissionItem[];
  }