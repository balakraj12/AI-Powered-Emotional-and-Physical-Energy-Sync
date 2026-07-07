import mongoose from 'mongoose';

const TaskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    energyRequired: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium',
    },
    vibeRequired: {
      type: String,
      enum: ['Calm', 'Focused', 'Stressed', 'Energetic', 'Tired'],
      required: [true, 'Required vibe is required'],
    },
    completed: {
      type: Boolean,
      default: false,
    },
    dueDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for faster querying, filtering, and sorting
TaskSchema.index({ user: 1, completed: 1, createdAt: -1 });
TaskSchema.index({ user: 1, title: 'text' }); // support search

export const TaskModel = mongoose.model('Task', TaskSchema);
