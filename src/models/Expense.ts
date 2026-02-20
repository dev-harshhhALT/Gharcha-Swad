import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IExpense extends Document {
  title: string;
  amount: number;
  category: 'inventory' | 'bill' | 'salary' | 'other';
  date: Date;
  notes?: string;
  paymentMethod: string;
  createdAt: Date;
  updatedAt: Date;
}

const ExpenseSchema = new Schema<IExpense>(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    category: {
      type: String,
      enum: ['inventory', 'bill', 'salary', 'other'],
      default: 'other',
    },
    date: {
      type: Date,
      default: Date.now,
    },
    notes: {
      type: String,
      trim: true,
    },
    paymentMethod: {
      type: String,
      default: 'Cash',
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index for date range queries and category filtering
ExpenseSchema.index({ date: -1 });
ExpenseSchema.index({ category: 1 });

const Expense: Model<IExpense> = mongoose.models.Expense || mongoose.model<IExpense>('Expense', ExpenseSchema);

export default Expense;
