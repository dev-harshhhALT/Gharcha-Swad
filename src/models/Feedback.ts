import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IFeedback extends Document {
  user?: mongoose.Types.ObjectId;
  name?: string;
  contact?: string; // email or phone
  type: 'bug' | 'suggestion' | 'other';
  message: string;
  status: 'new' | 'reviewed' | 'resolved' | 'ignored';
  appVersion?: string; // Optional field for PWA debugging
  createdAt: Date;
  updatedAt: Date;
}

const FeedbackSchema = new Schema<IFeedback>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: false,
    },
    name: {
      type: String,
      trim: true,
    },
    contact: {
      type: String,
      trim: true,
    },
    type: {
      type: String,
      enum: ['bug', 'suggestion', 'other'],
      default: 'other',
      required: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    status: {
      type: String,
      enum: ['new', 'reviewed', 'resolved', 'ignored'],
      default: 'new',
    },
    appVersion: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent re-compilation error in Next.js
export const Feedback: Model<IFeedback> = mongoose.models.Feedback || mongoose.model<IFeedback>('Feedback', FeedbackSchema);
export default Feedback;
