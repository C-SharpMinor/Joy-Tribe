import mongoose, { Document, Schema } from 'mongoose';

export interface IAdminConfig extends Document {
  key: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}

const adminConfigSchema = new Schema<IAdminConfig>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: 'admin',
    },
    passwordHash: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const AdminConfig = mongoose.model<IAdminConfig>(
  'AdminConfig',
  adminConfigSchema
);