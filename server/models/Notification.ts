import mongoose from 'mongoose';

const NotificationSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    category: {
      type: String,
      enum: ['productivity', 'wellness', 'exercise', 'warning'],
      default: 'wellness',
    },
    title: {
      type: String,
      required: [true, 'Notification title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Notification description is required'],
      trim: true,
    },
    actionableStep: {
      type: String,
      default: '',
      trim: true,
    },
    estimatedTime: {
      type: String,
      default: '5 min',
    },
    completed: {
      type: Boolean,
      default: false,
    },
    read: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

NotificationSchema.index({ user: 1, read: 1, createdAt: -1 });

export const NotificationModel = mongoose.model('Notification', NotificationSchema);
