// path: /src/models/User.ts
import mongoose, { Schema, Document, Model } from 'mongoose';

/**
 * User Model - For customer accounts
 * Supports OTP-based authentication
 */

export interface IUser extends Document {
  phone: string;
  name?: string;
  email?: string;
  otp?: string;
  otpExpiry?: Date;
  verified: boolean;
  lastActive?: Date;
  cart: Array<{
    menuItemId: string;
    nameMarathi: string;
    nameEnglish?: string;
    price: number;
    quantity: number;
    imageUrl?: string;
    addedAt: Date;
  }>;
  savedAddresses: Array<{
    _id?: string;
    tag: string;
    address: string;
    isDefault: boolean;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    phone: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      match: /^[+]?[0-9]{10,15}$/,
    },
    name: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    otp: {
      type: String,
      select: false, // Don't return OTP by default
    },
    otpExpiry: {
      type: Date,
      select: false,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    lastActive: {
      type: Date,
      default: Date.now,
    },
    cart: [
      {
        menuItemId: { type: String, required: true },
        nameMarathi: { type: String, required: true },
        nameEnglish: { type: String },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true, min: 1 },
        imageUrl: { type: String },
        addedAt: { type: Date, default: Date.now },
        _id: false
      },
    ],
    savedAddresses: [
      {
        tag: { type: String, required: true }, // Home, Work, etc.
        address: { type: String, required: true },
        isDefault: { type: Boolean, default: false },
      }
    ],
  },
  {
    timestamps: true,
  }
);

// Index for faster phone lookups
UserSchema.index({ phone: 1 });

// Clean up expired OTPs (run periodically)
UserSchema.index({ otpExpiry: 1 }, { expireAfterSeconds: 0 });

const User: Model<IUser> = mongoose.models.User || mongoose.model<IUser>('User', UserSchema);

export default User;
