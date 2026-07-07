import mongoose from 'mongoose';

// Track connection state
let isConnected = false;

export async function connectDB() {
  if (isConnected) {
    console.log('Using existing MongoDB connection');
    return true;
  }

  const mongoURI = process.env.MONGODB_URI;

  if (!mongoURI) {
    console.warn(
      '⚠️ MONGODB_URI is not defined in environment variables.\n' +
      '👉 Dev mode activated: Authentication will run using fully-featured local state fallback.\n' +
      '👉 To connect a real database, add MONGODB_URI to your env settings.'
    );
    return false;
  }

  try {
    const db = await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s
    });
    isConnected = db.connection.readyState === 1;
    console.log('✅ Successfully connected to MongoDB Database');
    return true;
  } catch (error: any) {
    console.error('❌ Failed to connect to MongoDB:', error?.message || error);
    console.warn('⚠️ Mongoose connection failed. Reverting to dev memory-fallback for reliability.');
    return false;
  }
}

export function getIsConnected() {
  return isConnected;
}
