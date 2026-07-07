import mongoose from 'mongoose';

const SessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    duration: {
      type: Number,
      required: [true, 'Duration in seconds is required'],
      min: [10, 'Duration must be at least 10 seconds'],
    },
    emotionBefore: {
      type: String,
      enum: ['Calm', 'Focused', 'Stressed', 'Energetic', 'Tired'],
      required: true,
    },
    physicalBefore: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
    },
    emotionAfter: {
      type: String,
      enum: ['Calm', 'Focused', 'Stressed', 'Energetic', 'Tired'],
      required: true,
    },
    physicalAfter: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
    },
    notes: {
      type: String,
      default: '',
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters'],
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
  },
  {
    timestamps: true,
  }
);

SessionSchema.index({ user: 1, createdAt: -1 });

export const SessionModel = mongoose.model('Session', SessionSchema);
