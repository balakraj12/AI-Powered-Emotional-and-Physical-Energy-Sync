import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../lib/api';
import { useAuth } from './AuthContext';
import { Task, SyncSession, DailyLog, EmotionalState } from '../types';

interface SomaticContextType {
  tasks: Task[];
  sessions: SyncSession[];
  logs: DailyLog[];
  currentEmotion: EmotionalState;
  currentPhysical: number;
  searchQuery: string;
  isSomaticLoading: boolean;
  
  // State setters & Actions
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  setSessions: React.Dispatch<React.SetStateAction<SyncSession[]>>;
  setLogs: React.Dispatch<React.SetStateAction<DailyLog[]>>;
  setCurrentEmotion: (emotion: EmotionalState) => void;
  setCurrentPhysical: (score: number) => void;
  setSearchQuery: (query: string) => void;
  
  // Task Actions
  loadTasks: () => Promise<void>;
  addTask: (title: string, energyRequired: 'Low' | 'Medium' | 'High', vibeRequired: EmotionalState) => Promise<Task>;
  toggleTaskComplete: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  
  // Session Actions
  loadSessions: () => Promise<void>;
  addSession: (duration: number, emotionBefore: EmotionalState, physicalBefore: number, emotionAfter: EmotionalState, physicalAfter: number, notes: string, rating: number) => Promise<SyncSession>;
  deleteSession: (id: string) => Promise<void>;
  
  // Analytics Actions
  loadAnalyticsLogs: () => Promise<void>;
  upsertDailyLog: (logData: Partial<DailyLog>) => Promise<DailyLog>;
  deleteDailyLog: (date: string) => Promise<void>;
}

const SomaticContext = createContext<SomaticContextType | undefined>(undefined);

// Static Seed values to make the app look stunning out-of-the-box
const initialTasksSeed: Task[] = [
  { id: 't-1', title: 'Define SaaS database schemas in MongoDB', energyRequired: 'High', vibeRequired: 'Focused', completed: false, createdAt: new Date().toISOString() },
  { id: 't-2', title: 'Refactor Express routing modules', energyRequired: 'Medium', vibeRequired: 'Focused', completed: true, createdAt: new Date().toISOString() },
  { id: 't-3', title: 'Integrate MediaPipe landmark tracker', energyRequired: 'High', vibeRequired: 'Energetic', completed: false, createdAt: new Date().toISOString() },
  { id: 't-4', title: 'Review documentation with team', energyRequired: 'Low', vibeRequired: 'Calm', completed: false, createdAt: new Date().toISOString() },
  { id: 't-5', title: 'Answer developer support emails', energyRequired: 'Low', vibeRequired: 'Tired', completed: true, createdAt: new Date().toISOString() }
];

const initialSessionsSeed: SyncSession[] = [
  {
    id: 's-1',
    duration: 1500,
    emotionBefore: 'Stressed',
    physicalBefore: 4,
    emotionAfter: 'Calm',
    physicalAfter: 6,
    notes: 'Completed MongoDB setup block. Stress level decreased nicely.',
    rating: 5,
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
  },
  {
    id: 's-2',
    duration: 1200,
    emotionBefore: 'Focused',
    physicalBefore: 8,
    emotionAfter: 'Focused',
    physicalAfter: 7,
    notes: 'Sprint completed. Clean, high-throughput distraction-free coding session.',
    rating: 4,
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString()
  }
];

const initialLogsSeed: DailyLog[] = [
  { date: 'Mon', emotionScore: 7, physicalScore: 6, focusScore: 75, productivityScore: 80 },
  { date: 'Tue', emotionScore: 8, physicalScore: 7, focusScore: 82, productivityScore: 85 },
  { date: 'Wed', emotionScore: 5, physicalScore: 5, focusScore: 60, productivityScore: 70 },
  { date: 'Thu', emotionScore: 9, physicalScore: 8, focusScore: 94, productivityScore: 90 },
  { date: 'Fri', emotionScore: 6, physicalScore: 7, focusScore: 78, productivityScore: 75 },
  { date: 'Sat', emotionScore: 8, physicalScore: 9, focusScore: 88, productivityScore: 85 },
  { date: 'Sun', emotionScore: 9, physicalScore: 8, focusScore: 92, productivityScore: 95 }
];

export const SomaticProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, refreshMe } = useAuth();
  const [tasks, setTasks] = useState<Task[]>(initialTasksSeed);
  const [sessions, setSessions] = useState<SyncSession[]>(initialSessionsSeed);
  const [logs, setLogs] = useState<DailyLog[]>(initialLogsSeed);
  const [currentEmotion, setCurrentEmotion] = useState<EmotionalState>('Focused');
  const [currentPhysical, setCurrentPhysical] = useState<number>(7);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSomaticLoading, setIsSomaticLoading] = useState<boolean>(false);

  // Load user data upon successful login
  useEffect(() => {
    if (isAuthenticated) {
      const loadAllData = async () => {
        setIsSomaticLoading(true);
        try {
          await Promise.all([
            loadTasks(),
            loadSessions(),
            loadAnalyticsLogs()
          ]);
        } catch (err) {
          console.warn('[SomaticContext] Error loading user database logs. Proceeding with seed-fallback indicators.', err);
        } finally {
          setIsSomaticLoading(false);
        }
      };
      loadAllData();
    } else {
      // Clear or reset to seed when logged out
      setTasks(initialTasksSeed);
      setSessions(initialSessionsSeed);
      setLogs(initialLogsSeed);
    }
  }, [isAuthenticated]);

  const loadTasks = async () => {
    try {
      const res = await api.getTasks();
      if (res.success) {
        // If the backend returns empty and we have nothing, we can merge with seed data or show empty
        if (res.items && res.items.length > 0) {
          setTasks(res.items);
        }
      }
    } catch (err) {
      console.warn('[SomaticContext] Task fetch failed. Defaulting to local cache.');
    }
  };

  const addTask = async (title: string, energyRequired: 'Low' | 'Medium' | 'High', vibeRequired: EmotionalState): Promise<Task> => {
    try {
      const res = await api.createTask({ title, energyRequired, vibeRequired });
      if (res.success && res.task) {
        setTasks((prev) => [res.task, ...prev]);
        return res.task;
      }
      throw new Error('Could not create task');
    } catch (err) {
      // Local fallback in case user works offline/without MongoDB configured yet
      const fallbackTask: Task = {
        id: 't-fallback-' + Math.random().toString(36).substring(2, 9),
        title,
        energyRequired,
        vibeRequired,
        completed: false,
        createdAt: new Date().toISOString()
      };
      setTasks((prev) => [fallbackTask, ...prev]);
      return fallbackTask;
    }
  };

  const toggleTaskComplete = async (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (!task) return;

    try {
      const updatedStatus = !task.completed;
      if (id.startsWith('t-fallback-')) {
        // Mock update
        setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: updatedStatus } : t)));
        return;
      }
      const res = await api.updateTask(id, { completed: updatedStatus });
      if (res.success && res.task) {
        setTasks((prev) => prev.map((t) => (t.id === id ? res.task : t)));
      }
    } catch (err) {
      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
    }
  };

  const deleteTask = async (id: string) => {
    try {
      if (id.startsWith('t-fallback-')) {
        setTasks((prev) => prev.filter((t) => t.id !== id));
        return;
      }
      const res = await api.deleteTask(id);
      if (res.success) {
        setTasks((prev) => prev.filter((t) => t.id !== id));
      }
    } catch (err) {
      // Local fallback delete
      setTasks((prev) => prev.filter((t) => t.id !== id));
    }
  };

  const loadSessions = async () => {
    try {
      const res = await api.getSessions();
      if (res.success) {
        if (res.items && res.items.length > 0) {
          setSessions(res.items);
        }
      }
    } catch (err) {
      console.warn('[SomaticContext] Session fetch failed. Defaulting to local cache.');
    }
  };

  const addSession = async (
    duration: number,
    emotionBefore: EmotionalState,
    physicalBefore: number,
    emotionAfter: EmotionalState,
    physicalAfter: number,
    notes: string,
    rating: number
  ): Promise<SyncSession> => {
    try {
      const res = await api.createSession({
        duration,
        emotionBefore,
        physicalBefore,
        emotionAfter,
        physicalAfter,
        notes,
        rating
      });
      if (res.success && res.session) {
        setSessions((prev) => [res.session, ...prev]);
        // Also sync profile minutes automatically
        refreshMe();
        return res.session;
      }
      throw new Error('Session creation error');
    } catch (err) {
      const fallbackSession: SyncSession = {
        id: 's-fallback-' + Math.random().toString(36).substring(2, 9),
        duration,
        emotionBefore,
        physicalBefore,
        emotionAfter,
        physicalAfter,
        notes,
        rating,
        createdAt: new Date().toISOString()
      };
      setSessions((prev) => [fallbackSession, ...prev]);
      return fallbackSession;
    }
  };

  const deleteSession = async (id: string) => {
    try {
      if (id.startsWith('s-fallback-')) {
        setSessions((prev) => prev.filter((s) => s.id !== id));
        return;
      }
      const res = await api.deleteSession(id);
      if (res.success) {
        setSessions((prev) => prev.filter((s) => s.id !== id));
      }
    } catch (err) {
      setSessions((prev) => prev.filter((s) => s.id !== id));
    }
  };

  const loadAnalyticsLogs = async () => {
    try {
      const res = await api.getAnalyticsLogs();
      if (res.success) {
        if (res.logs && res.logs.length > 0) {
          setLogs(res.logs);
        }
      }
    } catch (err) {
      console.warn('[SomaticContext] Analytics log fetch failed. Defaulting to local cache.');
    }
  };

  const upsertDailyLog = async (logData: Partial<DailyLog>): Promise<DailyLog> => {
    try {
      const res = await api.upsertAnalyticsLog(logData);
      if (res.success && res.log) {
        setLogs((prev) => {
          const index = prev.findIndex((l) => l.date === logData.date);
          if (index !== -1) {
            const updated = [...prev];
            updated[index] = res.log;
            return updated;
          } else {
            return [...prev, res.log];
          }
        });
        return res.log;
      }
      throw new Error('Upsert error');
    } catch (err) {
      const fallbackLog: DailyLog = {
        date: logData.date || 'Today',
        emotionScore: logData.emotionScore || 5,
        physicalScore: logData.physicalScore || 5,
        focusScore: logData.focusScore || 50,
        productivityScore: logData.productivityScore || 50
      };
      setLogs((prev) => {
        const index = prev.findIndex((l) => l.date === logData.date);
        if (index !== -1) {
          const updated = [...prev];
          updated[index] = fallbackLog;
          return updated;
        } else {
          return [...prev, fallbackLog];
        }
      });
      return fallbackLog;
    }
  };

  const deleteDailyLog = async (date: string) => {
    try {
      const res = await api.deleteAnalyticsLog(date);
      if (res.success) {
        setLogs((prev) => prev.filter((l) => l.date !== date));
      }
    } catch (err) {
      setLogs((prev) => prev.filter((l) => l.date !== date));
    }
  };

  return (
    <SomaticContext.Provider
      value={{
        tasks,
        sessions,
        logs,
        currentEmotion,
        currentPhysical,
        searchQuery,
        isSomaticLoading,
        setTasks,
        setSessions,
        setLogs,
        setCurrentEmotion,
        setCurrentPhysical,
        setSearchQuery,
        loadTasks,
        addTask,
        toggleTaskComplete,
        deleteTask,
        loadSessions,
        addSession,
        deleteSession,
        loadAnalyticsLogs,
        upsertDailyLog,
        deleteDailyLog
      }}
    >
      {children}
    </SomaticContext.Provider>
  );
};

export const useSomatic = () => {
  const context = useContext(SomaticContext);
  if (!context) {
    throw new Error('useSomatic must be used within a SomaticProvider');
  }
  return context;
};
