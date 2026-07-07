import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../lib/api';
import { AppNotification } from '../types';

export interface Toast {
  id: string;
  category: 'productivity' | 'wellness' | 'exercise' | 'warning';
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  description: string;
  duration?: number;
}

interface NotificationContextType {
  notifications: AppNotification[];
  toasts: Toast[];
  isLoading: boolean;
  browserPermission: NotificationPermission;
  settings: {
    browserEnabled: boolean;
    breakReminderEnabled: boolean;
    lowFocusEnabled: boolean;
    achievementEnabled: boolean;
    sessionCompleteEnabled: boolean;
  };
  requestBrowserPermission: () => Promise<NotificationPermission>;
  triggerNotification: (params: {
    category: 'productivity' | 'wellness' | 'exercise' | 'warning';
    title: string;
    description: string;
    actionableStep?: string;
    estimatedTime?: string;
    type?: 'success' | 'info' | 'warning' | 'error';
  }) => Promise<void>;
  addToast: (toast: Omit<Toast, 'id'>) => void;
  removeToast: (id: string) => void;
  loadNotifications: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  updateSettings: (updates: Partial<NotificationContextType['settings']>) => void;
  triggerBreakReminder: () => void;
  triggerLowFocusAlert: (score: number) => void;
  triggerAchievementAlert: (achievementName: string) => void;
  triggerSessionCompleteAlert: (durationMinutes: number) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [browserPermission, setBrowserPermission] = useState<NotificationPermission>(
    typeof window !== 'undefined' ? Notification.permission : 'default'
  );

  // Settings loaded from localStorage
  const [settings, setSettings] = useState(() => {
    const defaultSettings = {
      browserEnabled: true,
      breakReminderEnabled: true,
      lowFocusEnabled: true,
      achievementEnabled: true,
      sessionCompleteEnabled: true,
    };
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('somatic_notification_settings');
      return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
    }
    return defaultSettings;
  });

  // Save settings on update
  const updateSettings = useCallback((updates: Partial<typeof settings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...updates };
      localStorage.setItem('somatic_notification_settings', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Request browser notification permission
  const requestBrowserPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'denied';
    }
    const permission = await Notification.requestPermission();
    setBrowserPermission(permission);
    return permission;
  }, []);

  // Sync notifications from DB
  const loadNotifications = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await api.getNotifications();
      if (response.success && response.items) {
        setNotifications(response.items);
      }
    } catch (error) {
      console.warn('Backend unavailable, using simulated notifications log.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Toast controls
  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = `toast-${Math.random().toString(36).substring(2, 9)}`;
    const newToast = { ...toast, id };
    setToasts((prev) => [...prev, newToast]);

    const duration = toast.duration ?? 5000;
    if (duration > 0) {
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Trigger Notification (Both Browser and Toast + log to Database)
  const triggerNotification = useCallback(
    async (params: {
      category: 'productivity' | 'wellness' | 'exercise' | 'warning';
      title: string;
      description: string;
      actionableStep?: string;
      estimatedTime?: string;
      type?: 'success' | 'info' | 'warning' | 'error';
    }) => {
      const { category, title, description, actionableStep, estimatedTime, type = 'info' } = params;

      // 1. Show Toast Notification
      addToast({
        category,
        type,
        title,
        description,
      });

      // 2. Play subtle haptic frequency audio feedback if supported
      try {
        if (typeof window !== 'undefined' && 'AudioContext' in window) {
          const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
          const oscillator = audioCtx.createOscillator();
          const gainNode = audioCtx.createGain();

          oscillator.type = 'sine';
          // Clean chime frequency
          oscillator.frequency.setValueAtTime(category === 'warning' ? 320 : 523.25, audioCtx.currentTime); // C5 or E4
          gainNode.gain.setValueAtTime(0.08, audioCtx.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);

          oscillator.connect(gainNode);
          gainNode.connect(audioCtx.destination);
          oscillator.start();
          oscillator.stop(audioCtx.currentTime + 0.3);
        }
      } catch (err) {
        // Audio API may be blocked by user gesture
      }

      // 3. Show Native Browser Notification if enabled and permitted
      if (
        settings.browserEnabled &&
        browserPermission === 'granted' &&
        typeof window !== 'undefined' &&
        'Notification' in window
      ) {
        try {
          new Notification(title, {
            body: description,
            icon: '/favicon.ico',
          });
        } catch (err) {
          console.warn('Browser Notification error:', err);
        }
      }

      // 4. Record/Persist to Backend Database
      try {
        const response = await api.createNotification({
          category,
          title,
          description,
          actionableStep: actionableStep || '',
          estimatedTime: estimatedTime || '5 min',
          completed: false,
          read: false,
        });

        if (response.success && response.notification) {
          setNotifications((prev) => [response.notification, ...prev]);
        }
      } catch (err) {
        // Fallback for offline mode: add mock notification to local state
        const fallbackNotification: AppNotification = {
          id: `notif-${Math.random().toString(36).substring(2, 9)}`,
          category,
          title,
          description,
          actionableStep,
          estimatedTime,
          completed: false,
          read: false,
          createdAt: new Date().toISOString(),
        };
        setNotifications((prev) => [fallbackNotification, ...prev]);
      }
    },
    [addToast, browserPermission, settings.browserEnabled]
  );

  // Mark single as read
  const markAsRead = useCallback(async (id: string) => {
    try {
      await api.updateNotification(id, { read: true });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    } catch (err) {
      // Local state fallback
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
    }
  }, []);

  // Mark all as read
  const markAllAsRead = useCallback(async () => {
    try {
      await api.markAllNotificationsAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    }
  }, []);

  // Delete notification
  const deleteNotification = useCallback(async (id: string) => {
    try {
      await api.deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }
  }, []);

  // Specific Alarms triggers
  const triggerBreakReminder = useCallback(() => {
    if (!settings.breakReminderEnabled) return;
    triggerNotification({
      category: 'wellness',
      title: 'Somatic Break Reminder',
      description: 'You have been working intensely. Standing up to stretch or doing a quick box-breathing loop resets cognitive fatigue!',
      actionableStep: 'Stand up and perform light stretching or walk without looking at screens.',
      estimatedTime: '5 mins',
      type: 'info',
    });
  }, [settings.breakReminderEnabled, triggerNotification]);

  const triggerLowFocusAlert = useCallback((score: number) => {
    if (!settings.lowFocusEnabled) return;
    triggerNotification({
      category: 'warning',
      title: 'Focus Drop Alert',
      description: `Your focus quotient dropped to ${score}%. Take a deep somatic breath to restore vascular oxygen flow and concentration.`,
      actionableStep: 'Engage a 2-minute bio-recharge breathing session.',
      estimatedTime: '2 mins',
      type: 'warning',
    });
  }, [settings.lowFocusEnabled, triggerNotification]);

  const triggerAchievementAlert = useCallback((achievementName: string) => {
    if (!settings.achievementEnabled) return;
    triggerNotification({
      category: 'productivity',
      title: 'New Achievement Unlocked!',
      description: `Outstanding work! You've unlocked: "${achievementName}". Keep maintaining your high coherence patterns.`,
      actionableStep: 'Check your streak on your profile dashboard.',
      estimatedTime: '1 min',
      type: 'success',
    });
  }, [settings.achievementEnabled, triggerNotification]);

  const triggerSessionCompleteAlert = useCallback((durationMinutes: number) => {
    if (!settings.sessionCompleteEnabled) return;
    triggerNotification({
      category: 'exercise',
      title: 'Deep Work Session Complete!',
      description: `Incredible! You completed a ${durationMinutes}-minute high-fidelity cognitive sprint block. Syncing bio-metrics...`,
      actionableStep: 'Log your session details and rating now.',
      estimatedTime: '1 min',
      type: 'success',
    });
  }, [settings.sessionCompleteEnabled, triggerNotification]);

  // Load notifications on mount / authorization change
  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        toasts,
        isLoading,
        browserPermission,
        settings,
        requestBrowserPermission,
        triggerNotification,
        addToast,
        removeToast,
        loadNotifications,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        updateSettings,
        triggerBreakReminder,
        triggerLowFocusAlert,
        triggerAchievementAlert,
        triggerSessionCompleteAlert,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotificationContext = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotificationContext must be used within a NotificationProvider');
  }
  return context;
};
