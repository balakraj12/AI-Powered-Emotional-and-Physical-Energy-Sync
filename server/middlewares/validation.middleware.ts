import { Request, Response, NextFunction } from 'express';
import { z, ZodError } from 'zod';

// Define enterprise schemas with universally safe Zod patterns
export const schemas = {
  register: z.object({
    username: z
      .string()
      .min(3, { message: 'Username must be at least 3 characters long' })
      .max(30, { message: 'Username must not exceed 30 characters' })
      .regex(/^[a-zA-Z0-9_]+$/, { message: 'Username can only contain letters, numbers, and underscores' }),
    email: z
      .string()
      .email({ message: 'Invalid email address' })
      .toLowerCase(),
    password: z
      .string()
      .min(8, { message: 'Password must be at least 8 characters long' })
      .regex(/[A-Z]/, { message: 'Password must contain at least one uppercase letter' })
      .regex(/[a-z]/, { message: 'Password must contain at least one lowercase letter' })
      .regex(/[0-9]/, { message: 'Password must contain at least one number' })
      .regex(/[^A-Za-z0-9]/, { message: 'Password must contain at least one special character' }),
  }),

  login: z.object({
    email: z
      .string()
      .email({ message: 'Invalid email address' })
      .toLowerCase(),
    password: z.string().min(1, { message: 'Password is required' }),
  }),

  forgotPassword: z.object({
    email: z
      .string()
      .email({ message: 'Invalid email address' })
      .toLowerCase(),
  }),

  resetPassword: z.object({
    password: z
      .string()
      .min(8, { message: 'Password must be at least 8 characters long' })
      .regex(/[A-Z]/, { message: 'Password must contain at least one uppercase letter' })
      .regex(/[a-z]/, { message: 'Password must contain at least one lowercase letter' })
      .regex(/[0-9]/, { message: 'Password must contain at least one number' })
      .regex(/[^A-Za-z0-9]/, { message: 'Password must contain at least one special character' }),
  }),

  changePassword: z.object({
    currentPassword: z.string().min(1, { message: 'Current password is required' }),
    newPassword: z
      .string()
      .min(8, { message: 'New password must be at least 8 characters long' })
      .regex(/[A-Z]/, { message: 'Password must contain at least one uppercase letter' })
      .regex(/[a-z]/, { message: 'Password must contain at least one lowercase letter' })
      .regex(/[0-9]/, { message: 'Password must contain at least one number' })
      .regex(/[^A-Za-z0-9]/, { message: 'Password must contain at least one special character' }),
  }),

  updateProfile: z.object({
    username: z
      .string()
      .min(3, { message: 'Username must be at least 3 characters long' })
      .regex(/^[a-zA-Z0-9_]+$/, { message: 'Username can only contain letters, numbers, and underscores' })
      .optional(),
    bio: z.string().max(300, { message: 'Bio cannot exceed 300 characters' }).optional(),
    avatarUrl: z.string().url({ message: 'Avatar must be a valid URL' }).or(z.string().length(0)).optional(),
  }),

  createTask: z.object({
    title: z.string().min(1, { message: 'Task title is required' }).max(100, { message: 'Title cannot exceed 100 characters' }),
    energyRequired: z.enum(['Low', 'Medium', 'High']).optional(),
    vibeRequired: z.enum(['Calm', 'Focused', 'Stressed', 'Energetic', 'Tired'], { message: 'Invalid emotional vibe value' }),
    completed: z.boolean().optional(),
    dueDate: z.string().optional().nullable(),
  }),

  updateTask: z.object({
    title: z.string().min(1).max(100).optional(),
    energyRequired: z.enum(['Low', 'Medium', 'High']).optional(),
    vibeRequired: z.enum(['Calm', 'Focused', 'Stressed', 'Energetic', 'Tired']).optional(),
    completed: z.boolean().optional(),
    dueDate: z.string().optional().nullable(),
  }),

  createSession: z.object({
    duration: z.number().min(10, { message: 'Session must last at least 10 seconds' }),
    emotionBefore: z.enum(['Calm', 'Focused', 'Stressed', 'Energetic', 'Tired']),
    physicalBefore: z.number().min(1).max(10),
    emotionAfter: z.enum(['Calm', 'Focused', 'Stressed', 'Energetic', 'Tired']),
    physicalAfter: z.number().min(1).max(10),
    notes: z.string().max(500).optional(),
    rating: z.number().min(1).max(5),
  }),

  updateSession: z.object({
    notes: z.string().max(500).optional(),
    rating: z.number().min(1).max(5).optional(),
  }),

  upsertDailyLog: z.object({
    date: z.string().min(1, { message: 'Date identifier is required' }),
    emotionScore: z.number().min(1).max(10),
    physicalScore: z.number().min(1).max(10),
    focusScore: z.number().min(1).max(100),
    productivityScore: z.number().min(1).max(100),
  }),

  createNotification: z.object({
    category: z.enum(['productivity', 'wellness', 'exercise', 'warning']).optional(),
    title: z.string().min(1, { message: 'Title is required' }),
    description: z.string().min(1, { message: 'Description is required' }),
    actionableStep: z.string().optional(),
    estimatedTime: z.string().optional(),
    completed: z.boolean().optional(),
    read: z.boolean().optional(),
  }),

  updateNotification: z.object({
    completed: z.boolean().optional(),
    read: z.boolean().optional(),
  }),

  updatePreference: z.object({
    notificationsEnabled: z.boolean().optional(),
    audioBreathsEnabled: z.boolean().optional(),
    sensitivity: z.number().min(1).max(10).optional(),
    theme: z.enum(['dark', 'light']).optional(),
  }),
};

// Generic validation middleware
export function validate(schema: z.ZodSchema) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      req.body = await schema.parseAsync(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: error.issues.map((err) => ({
            field: err.path.join('.'),
            message: err.message,
          })),
        });
        return;
      }
      next(error);
    }
  };
}
