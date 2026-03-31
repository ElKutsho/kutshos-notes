import mongoose, { Document, Schema } from 'mongoose';

export interface IPage extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  icon: string;
  coverImage: string;
  content: any;
  userId: mongoose.Types.ObjectId;
  parentId: mongoose.Types.ObjectId | null;
  order: number;
  isArchived: boolean;
  isFavorite: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const pageSchema = new Schema<IPage>(
  {
    title: {
      type: String,
      default: 'Untitled',
      trim: true,
    },
    icon: {
      type: String,
      default: '',
    },
    coverImage: {
      type: String,
      default: '',
    },
    content: {
      type: Schema.Types.Mixed,
      default: [],
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    parentId: {
      type: Schema.Types.ObjectId,
      ref: 'Page',
      default: null,
    },
    order: {
      type: Number,
      default: 0,
    },
    isArchived: {
      type: Boolean,
      default: false,
    },
    isFavorite: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Compound indexes for efficient queries
pageSchema.index({ userId: 1, parentId: 1, order: 1 });
pageSchema.index({ userId: 1, isArchived: 1 });

export const Page = mongoose.model<IPage>('Page', pageSchema);
