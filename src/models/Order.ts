import mongoose, { Schema, Document, Model } from 'mongoose';

/**
 * Order Model - Customer orders
 */

export interface IOrderItem {
  menuItem: string; // Cache menu ID (not ObjectId anymore)
  nameMarathi: string;
  price: number;
  quantity: number;
}

export interface IOrder extends Document {
  user?: mongoose.Types.ObjectId; // Optional for anonymous orders
  items: IOrderItem[];
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
  deliveryAddress?: string;
  phoneNumber: string;
  notes?: string;
  estimatedPickupTime?: Date; // Admin set pickup time
  createdAt: Date;
  updatedAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>({
  menuItem: {
    type: String, // Cache menu ID (string, not ObjectId)
    required: true,
  },
  nameMarathi: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  quantity: {
    type: Number,
    required: true,
    min: 1,
  },
});

const OrderSchema = new Schema<IOrder>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: false, // Allow anonymous orders
    },
    items: {
      type: [OrderItemSchema],
      required: true,
      validate: {
        validator: (items: IOrderItem[]) => items.length > 0,
        message: 'Order must have at least one item',
      },
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'],
      default: 'pending',
    },
    deliveryAddress: {
      type: String,
      trim: true,
    },
    phoneNumber: {
      type: String,
      required: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    estimatedPickupTime: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Index for user and status queries
OrderSchema.index({ user: 1, status: 1 });
OrderSchema.index({ createdAt: -1 });

const Order: Model<IOrder> = mongoose.models.Order || mongoose.model<IOrder>('Order', OrderSchema);

export default Order;
