// path: /src/lib/mongo.ts
import mongoose from 'mongoose';

/**
 * MongoDB connection singleton
 * Ensures we reuse the same connection in development (prevents connection pool exhaustion)
 */

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/gharcha_swad';

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable');
}

// Cache the mongoose connection
let cached: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null } =
  (global as any)._mongoose || { conn: null, promise: null };

if (!(global as any)._mongoose) {
  (global as any)._mongoose = cached;
}

/**
 * Connect to MongoDB
 * Returns the cached connection if available, otherwise creates a new one
 */
async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10, // Maintain up to 10 socket connections
    };

    cached.promise = mongoose.connect(MONGODB_URI, opts).then((mongooseInstance) => {
      console.log('MongoDB connected successfully');
      return mongooseInstance;
    });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    console.error('MongoDB connection error:', e);
    throw e;
  }

  return cached.conn;
}

export default connectDB;
