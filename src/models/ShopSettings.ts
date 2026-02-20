import mongoose, { Schema, Document } from 'mongoose';

export interface IShopSettings extends Document {
  isOpen: boolean;
  closedMessage: string;
  updatedAt: Date;
  updatedBy?: string;
}

const ShopSettingsSchema = new Schema<IShopSettings>({
  isOpen: {
    type: Boolean,
    default: true,
    required: true,
  },
  closedMessage: {
    type: String,
    default: 'सध्या दुकान बंद आहे. कृपया नंतर पुन्हा भेट द्या. (Shop is currently closed. Please visit again later.)',
    trim: true,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
  updatedBy: {
    type: String,
    trim: true,
  },
});

// Create a singleton-like behavior helper
export async function getShopSettings() {
  const Settings = mongoose.models.ShopSettings || mongoose.model<IShopSettings>('ShopSettings', ShopSettingsSchema);

  let settings = await Settings.findOne();

  if (!settings) {
    settings = await Settings.create({
      isOpen: true,
      updatedAt: new Date(),
    });
  }

  return settings;
}

export default mongoose.models.ShopSettings || mongoose.model<IShopSettings>('ShopSettings', ShopSettingsSchema);
