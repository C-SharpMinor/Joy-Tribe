import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IPollOption {
  _id?: Types.ObjectId;
  label: string;
  votes: number;
}

export interface IPoll extends Document {
  question: string;
  options: IPollOption[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const pollOptionSchema = new Schema<IPollOption>({
  label: {
    type: String,
    required: [true, 'Option label is required'],
    trim: true,
    maxlength: [80, 'Option label cannot exceed 80 characters'],
  },
  votes: {
    type: Number,
    default: 0,
    min: [0, 'Votes cannot be negative'],
  },
});

const pollSchema = new Schema<IPoll>(
  {
    question: {
      type: String,
      required: [true, 'Poll question is required'],
      trim: true,
      maxlength: [160, 'Poll question cannot exceed 160 characters'],
    },
    options: {
      type: [pollOptionSchema],
      required: [true, 'Poll options are required'],
      validate: {
        validator: (val: IPollOption[]) =>
          Array.isArray(val) && val.length >= 2 && val.length <= 4,
        message: 'A poll must have between 2 and 4 options',
      },
    },
    isActive: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

pollSchema.index({ createdAt: -1 });

export const Poll = mongoose.model<IPoll>('Poll', pollSchema);