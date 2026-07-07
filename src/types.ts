export type EmotionalState = 'Calm' | 'Focused' | 'Stressed' | 'Energetic' | 'Tired';

export interface UserProfile {
  username: string;
  email: string;
  avatarUrl: string;
  totalMinutesSynced: number;
  currentStreak: number;
  bio: string;
}

export interface Task {
  id: string;
  title: string;
  energyRequired: 'Low' | 'Medium' | 'High';
  vibeRequired: EmotionalState;
  completed: boolean;
  dueDate?: string;
  createdAt: string;
}

export interface SyncSession {
  id: string;
  duration: number; // in seconds
  emotionBefore: EmotionalState;
  physicalBefore: number; // 1 to 10
  emotionAfter: EmotionalState;
  physicalAfter: number; // 1 to 10
  notes: string;
  rating: number; // 1 to 5
  createdAt: string;
}

export interface SmartInsight {
  id: string;
  category: 'productivity' | 'wellness' | 'exercise' | 'warning';
  title: string;
  description: string;
  actionableStep: string;
  estimatedTime: string;
  completed: boolean;
}

export interface DailyLog {
  date: string;
  emotionScore: number; // 1-10 mapped
  physicalScore: number; // 1-10
  focusScore: number; // 1-100
  productivityScore: number; // 1-100
}

export interface AppNotification {
  id: string;
  category: 'productivity' | 'wellness' | 'exercise' | 'warning';
  title: string;
  description: string;
  actionableStep?: string;
  estimatedTime?: string;
  completed: boolean;
  read: boolean;
  createdAt: string;
}

