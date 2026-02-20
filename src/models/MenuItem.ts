import mongoose, { Schema, Document, Model } from 'mongoose';

/**
 * MenuItem Model - Menu items with images
 * Supports both legacy Base64 (deprecated) and new Cloudinary URLs
 */

export interface IMenuItem extends Document {
  nameEnglish: string;
  nameMarathi: string;
  description?: string;
  price: number;
  category: 'dinner' | 'snack' | 'beverage' | 'Thali' | 'special' | 'none';
  imageBase64?: string; // DEPRECATED: Stored directly in MongoDB. Migrating to imageUrl.
  imageUrl?: string; // NEW: Cloudinary URL
  available: boolean;
  isSpecial?: boolean;
  createdAt: Date;
  updatedAt: Date;
  expiresAt?: Date;
}

const MenuItemSchema = new Schema<IMenuItem>(
  {
    nameEnglish: {
      type: String,
      required: true,
      trim: true,
    },
    nameMarathi: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    category: {
      type: String,
      required: true,
      enum: ['dinner', 'snack', 'beverage', 'Thali', 'special', 'none'],
    },
    imageBase64: {
      type: String, // Deprecated
    },
    imageUrl: {
      type: String, // Cloud URL
    },
    available: {
      type: Boolean,
      default: true,
    },
    isSpecial: {
      type: Boolean,
      default: false,
    },
    expiresAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// TTL index - automatically delete documents after expiresAt
MenuItemSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

// Index for efficient queries
MenuItemSchema.index({ category: 1, available: 1 });
MenuItemSchema.index({ available: 1, expiresAt: 1 });

const MenuItem: Model<IMenuItem> =
  mongoose.models.MenuItem || mongoose.model<IMenuItem>('MenuItem', MenuItemSchema);

export default MenuItem;
