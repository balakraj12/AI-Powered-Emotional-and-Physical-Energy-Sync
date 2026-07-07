import mongoose from 'mongoose';

const PreferenceSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true, // 1-to-1 relationship with User
    },
    notificationsEnabled: {
      type: Boolean,
      default: true,
    },
    audioBreathsEnabled: {
      type: Boolean,
      default: true,
    },
    sensitivity: {
      type: Number,
      default: 5,
      min: 1,
      max: 10,
    },
    theme: {
      type: String,
      enum: ['dark', 'light'],
      default: 'dark',
    },
  },
  {
    timestamps: true,
  }
);

export const PreferenceModel = mongoose.model('Preference', PreferenceSchema);
