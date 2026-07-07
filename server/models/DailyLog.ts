import mongoose from 'mongoose';

const DailyLogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    date: {
      type: String, // e.g. 'Mon', 'Tue' or standard 'YYYY-MM-DD' formats
      required: [true, 'Date identifier is required'],
    },
    emotionScore: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
    },
    physicalScore: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
    },
    focusScore: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
    },
    productivityScore: {
      type: Number,
      required: true,
      min: 1,
      max: 100,
    },
  },
  {
    timestamps: true,
  }
);

// Unique combination of user and date format to avoid double entries per log interval
DailyLogSchema.index({ user: 1, date: 1 }, { unique: true });

export const DailyLogModel = mongoose.model('DailyLog', DailyLogSchema);
