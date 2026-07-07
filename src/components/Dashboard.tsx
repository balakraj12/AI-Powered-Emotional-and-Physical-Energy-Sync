import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  Sparkles, 
  ListTodo, 
  CheckCircle2, 
  ChevronRight, 
  Compass, 
  Info,
  X,
  Star
} from 'lucide-react';
import { EmotionalState, UserProfile, Task, SyncSession } from '../types';
import { useSomatic } from '../contexts/SomaticContext';
import { useNotifications } from '../hooks/useNotifications';

// Import modular premium components
import DailySummary from './dashboard/DailySummary';
import EmotionCard from './dashboard/EmotionCard';
import FocusCard from './dashboard/FocusCard';
import ProductivityCard from './dashboard/ProductivityCard';
import EnergyCard from './dashboard/EnergyCard';
import TimerCard from './dashboard/TimerCard';
import AnalyticsOverview from './dashboard/AnalyticsOverview';
import SmartRecommendations from './dashboard/SmartRecommendations';
import RecentSessions from './dashboard/RecentSessions';
import WebcamBiometricMonitor from './dashboard/WebcamBiometricMonitor';
import SomaticArchitecture from './dashboard/SomaticArchitecture';
import AdvancedProductivityAnalytics from './dashboard/AdvancedProductivityAnalytics';

interface DashboardProps {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  sessions: SyncSession[];
  setSessions: React.Dispatch<React.SetStateAction<SyncSession[]>>;
  currentEmotion: EmotionalState;
  setCurrentEmotion: (val: EmotionalState) => void;
  currentPhysical: number;
  setCurrentPhysical: (val: number) => void;
  isDarkMode: boolean;
  onNavigate?: (tab: string) => void;
}

export default function Dashboard({
  user,
  setUser,
  tasks,
  setTasks,
  sessions,
  setSessions,
  currentEmotion,
  setCurrentEmotion,
  currentPhysical,
  setCurrentPhysical,
  isDarkMode,
  onNavigate
}: DashboardProps) {
  
  // Bring in database actions from Somatic Context
  const { addSession, deleteSession } = useSomatic();
  
  // Bring in notification actions
  const { triggerLowFocusAlert, triggerSessionCompleteAlert, triggerBreakReminder } = useNotifications();

  // Pomodoro/Focus Session Timer state
  const [timerDuration, setTimerDuration] = useState<number>(1500); // 25 min default
  const [timerIsRunning, setTimerIsRunning] = useState<boolean>(false);
  const [sessionNotes, setSessionNotes] = useState<string>('');
  const [sessionRating, setSessionRating] = useState<number>(5);
  const [showLogSessionModal, setShowLogSessionModal] = useState<boolean>(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const hasAlertedLowFocus = useRef<boolean>(false);

  // Focus and Productivity Score calculations based on emotion and stamina
  const focusScore = (() => {
    let base = 60;
    if (currentEmotion === 'Focused') base += 25;
    else if (currentEmotion === 'Energetic') base += 15;
    else if (currentEmotion === 'Calm') base += 10;
    else if (currentEmotion === 'Stressed') base -= 25;
    else if (currentEmotion === 'Tired') base -= 20;

    base += (currentPhysical - 5) * 4;
    return Math.max(10, Math.min(100, base));
  })();

  const productivityScore = (() => {
    const completedTasks = tasks.filter(t => t.completed).length;
    const taskRatio = tasks.length > 0 ? (completedTasks / tasks.length) * 40 : 20;
    const focusFactor = focusScore * 0.6;
    return Math.round(taskRatio + focusFactor);
  })();

  // Low Focus Alert trigger
  useEffect(() => {
    if (focusScore < 50) {
      if (!hasAlertedLowFocus.current) {
        triggerLowFocusAlert(focusScore);
        hasAlertedLowFocus.current = true;
      }
    } else {
      hasAlertedLowFocus.current = false;
    }
  }, [focusScore, triggerLowFocusAlert]);

  // Timer Tick Effect
  useEffect(() => {
    if (timerIsRunning) {
      timerRef.current = setInterval(() => {
        setTimerDuration((prev) => {
          if (prev <= 1) {
            setTimerIsRunning(false);
            if (timerRef.current) clearInterval(timerRef.current);
            triggerSessionCompleteAlert(25);
            setShowLogSessionModal(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timerIsRunning, triggerSessionCompleteAlert]);

  const handleTimerToggle = () => {
    setTimerIsRunning(!timerIsRunning);
  };

  const handleTimerReset = () => {
    setTimerIsRunning(false);
    setTimerDuration(1500);
  };

  const formatTimerValue = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`;
  };

  // Submit complete focus session
  const handleLogSessionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const durationLogged = 1500 - timerDuration;
    const actualDuration = durationLogged > 0 ? durationLogged : 1500;

    try {
      // Calls database store directly via the async Context method
      await addSession(
        actualDuration,
        currentEmotion,
        currentPhysical,
        currentEmotion === 'Stressed' ? 'Calm' : currentEmotion,
        Math.min(10, currentPhysical + 1),
        sessionNotes || 'Standard focus session block synced.',
        sessionRating
      );

      // Refresh state values locally as fallback
      const mockSession: SyncSession = {
        id: Math.random().toString(36).substr(2, 9),
        duration: actualDuration,
        emotionBefore: currentEmotion,
        physicalBefore: currentPhysical,
        emotionAfter: currentEmotion === 'Stressed' ? 'Calm' : currentEmotion,
        physicalAfter: Math.min(10, currentPhysical + 1),
        notes: sessionNotes || 'Standard focus session block synced.',
        rating: sessionRating,
        createdAt: new Date().toISOString()
      };
      setSessions((prev) => [mockSession, ...prev]);

      // Update user streak score directly
      setUser((prev) => ({
        ...prev,
        totalMinutesSynced: prev.totalMinutesSynced + Math.round(actualDuration / 60),
        currentStreak: prev.currentStreak + 1
      }));
    } catch (err) {
      console.warn('Somatic Session storage fail fallback:', err);
    } finally {
      setShowLogSessionModal(false);
      setSessionNotes('');
      setSessionRating(5);
      setTimerDuration(1500);
    }
  };

  // Guided Box Breathing Stabilization State
  const [breathingStep, setBreathingStep] = useState<'Inhale' | 'Hold' | 'Exhale' | 'Ready'>('Ready');
  const [breathingSeconds, setBreathingSeconds] = useState<number>(0);
  const [isBreathingRunning, setIsBreathingRunning] = useState<boolean>(false);
  const breathTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isBreathingRunning) {
      breathTimerRef.current = setInterval(() => {
        setBreathingSeconds((prev) => {
          if (prev <= 1) {
            setBreathingStep((current) => {
              if (current === 'Ready' || current === 'Exhale') {
                setBreathingSeconds(4);
                return 'Inhale';
              } else if (current === 'Inhale') {
                setBreathingSeconds(4);
                return 'Hold';
              } else {
                setBreathingSeconds(4);
                return 'Exhale';
              }
            });
            return 4;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (breathTimerRef.current) clearInterval(breathTimerRef.current);
    }

    return () => {
      if (breathTimerRef.current) clearInterval(breathTimerRef.current);
    };
  }, [isBreathingRunning]);

  const handleStartBreathing = () => {
    if (isBreathingRunning) {
      setIsBreathingRunning(false);
      setBreathingStep('Ready');
      setBreathingSeconds(0);
    } else {
      setIsBreathingRunning(true);
      setBreathingStep('Inhale');
      setBreathingSeconds(4);
    }
  };

  return (
    <div className="space-y-8 pb-12 selection:bg-indigo-500/30">
      
      {/* 1. Daily Summary Welcome Banner */}
      <DailySummary
        user={user}
        sessions={sessions}
        tasks={tasks}
        isDarkMode={isDarkMode}
        focusScore={focusScore}
        productivityScore={productivityScore}
      />

      {/* 2. Primary Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column (8-Grid): Bio-Metrics, Focus Gauge, Analytics */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Inner 2x2 Grid of Core Somatic Metric Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <EmotionCard
              currentEmotion={currentEmotion}
              setCurrentEmotion={setCurrentEmotion}
              isDarkMode={isDarkMode}
            />

            <EnergyCard
              currentPhysical={currentPhysical}
              setCurrentPhysical={setCurrentPhysical}
              isDarkMode={isDarkMode}
            />

            <FocusCard
              focusScore={focusScore}
              currentEmotion={currentEmotion}
              isDarkMode={isDarkMode}
            />

            <ProductivityCard
              productivityScore={productivityScore}
              tasks={tasks}
              isDarkMode={isDarkMode}
            />
          </div>

          {/* Real-time Webcam Biometric Sync Monitor */}
          <WebcamBiometricMonitor
            currentEmotion={currentEmotion}
            setCurrentEmotion={setCurrentEmotion}
            currentPhysical={currentPhysical}
            setCurrentPhysical={setCurrentPhysical}
            isDarkMode={isDarkMode}
          />

          {/* Local Processing Engine Documentation Hub */}
          <SomaticArchitecture />

          {/* Advanced Multi-Dimensional Productivity Analytics (Chart.js) */}
          <AdvancedProductivityAnalytics />

          {/* High Fidelity Recharts Analytics Trends */}
          <AnalyticsOverview
            logs={[{ date: 'Mon', emotionScore: 7, physicalScore: 6, focusScore: 75, productivityScore: 80 },
                   { date: 'Tue', emotionScore: 8, physicalScore: 7, focusScore: 82, productivityScore: 85 },
                   { date: 'Wed', emotionScore: 5, physicalScore: 5, focusScore: 60, productivityScore: 70 },
                   { date: 'Thu', emotionScore: 9, physicalScore: 8, focusScore: 94, productivityScore: 90 },
                   { date: 'Fri', emotionScore: 6, physicalScore: 7, focusScore: 78, productivityScore: 75 },
                   { date: 'Sat', emotionScore: 8, physicalScore: 9, focusScore: 88, productivityScore: 85 },
                   { date: 'Sun', emotionScore: 9, physicalScore: 8, focusScore: 92, productivityScore: 95 }]}
            isDarkMode={isDarkMode}
          />

        </div>

        {/* Right Column (4-Grid): Sprint Timer, Smart Recommendations, Breathing Stabilization */}
        <div className="lg:col-span-4 space-y-8">
          
          {/* Kinetic Focus Sprint Timer */}
          <TimerCard
            timerDuration={timerDuration}
            setTimerDuration={setTimerDuration}
            timerIsRunning={timerIsRunning}
            onTimerToggle={handleTimerToggle}
            onTimerReset={handleTimerReset}
            formatTimerValue={formatTimerValue}
            isDarkMode={isDarkMode}
          />

          {/* Contextualized Smart Recommendations */}
          <SmartRecommendations
            currentEmotion={currentEmotion}
            currentPhysical={currentPhysical}
            isDarkMode={isDarkMode}
          />

          {/* Guided Somatic Box Breathing Rest Card */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.25 }}
            className="p-6 rounded-3xl border border-white/5 bg-neutral-900/30 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] flex flex-col justify-between relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full blur-3xl pointer-events-none" />

            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-rose-500/10 text-rose-500">
                  <Heart className="w-4 h-4" />
                </div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 font-mono">
                  Somatic Stabilizer
                </h3>
              </div>

              <p className="text-xs text-neutral-400 leading-relaxed">
                Guided Box Breathing cadence used to instantly lower blood pressure and steady elevated neural activity profiles.
              </p>

              <div className="p-5 rounded-2xl bg-neutral-950/60 border border-white/5 flex flex-col items-center justify-center text-center relative overflow-hidden">
                {/* Expand breathing pulse background */}
                <AnimatePresence>
                  {isBreathingRunning && (
                    <motion.div
                      key={breathingStep}
                      initial={{ scale: 0.8, opacity: 0.2 }}
                      animate={{ 
                        scale: breathingStep === 'Inhale' ? 1.5 : breathingStep === 'Hold' ? 1.5 : 0.8,
                        opacity: [0.2, 0.4, 0.2] 
                      }}
                      exit={{ scale: 0.8, opacity: 0 }}
                      transition={{ duration: 4, ease: 'easeInOut' }}
                      className="absolute w-24 h-24 rounded-full bg-rose-500/5 border border-rose-500/10 pointer-events-none"
                    />
                  )}
                </AnimatePresence>

                {isBreathingRunning ? (
                  <div className="space-y-1 relative z-10">
                    <span className="text-[9px] font-mono font-bold text-neutral-500 uppercase tracking-widest">
                      CALIBRATING CADENCE
                    </span>
                    <p className="text-xl font-extrabold text-rose-400 animate-pulse font-display">
                      {breathingStep}
                    </p>
                    <p className="text-4xl font-black font-mono text-white mt-1">
                      {breathingSeconds}s
                    </p>
                  </div>
                ) : (
                  <div className="py-2 text-center relative z-10">
                    <p className="text-xs text-neutral-400">Ready to initiate respiratory sync cycle?</p>
                    <p className="text-[10px] text-neutral-500 font-mono mt-1">4s Inhale • 4s Hold • 4s Exhale</p>
                  </div>
                )}

                <motion.button
                  id="breathing-trigger-btn"
                  onClick={handleStartBreathing}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="mt-5 w-full py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-850 text-white text-xs font-semibold border border-white/5 transition-all cursor-pointer relative z-10"
                >
                  {isBreathingRunning ? 'End Calibration' : 'Activate Box Breathing'}
                </motion.button>
              </div>
            </div>
          </motion.div>

        </div>

      </div>

      {/* 3. Somatic Tasks Priority Section */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.3 }}
        className="p-6 rounded-3xl border border-white/5 bg-neutral-900/30 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] relative overflow-hidden"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
              <ListTodo className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 font-mono">
                Task Priorities
              </h3>
              <p className="text-[9px] text-neutral-500 font-mono uppercase mt-0.5">
                BIO-ALIGNED WORKLOADS
              </p>
            </div>
          </div>
        </div>

        {tasks.filter(t => !t.completed).length === 0 ? (
          <div className="text-center py-8 border border-dashed border-white/5 rounded-2xl bg-neutral-950/20">
            <p className="text-xs text-neutral-500">No current pending tasks. Perfect state balance achieved.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tasks.filter(t => !t.completed).slice(0, 3).map((task) => (
              <motion.div 
                key={task.id}
                whileHover={{ y: -2, backgroundColor: 'rgba(255,255,255,0.02)' }}
                className="p-4 rounded-2xl border border-white/5 bg-neutral-950/40 flex items-center justify-between gap-3 transition-all"
              >
                <div className="space-y-1.5 min-w-0">
                  <h4 className="text-xs font-bold text-white truncate max-w-[190px]">{task.title}</h4>
                  <div className="flex items-center gap-2">
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded border ${
                      task.energyRequired === 'Low' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                      task.energyRequired === 'Medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                      'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    }`}>
                      Energy: {task.energyRequired}
                    </span>
                    <span className="text-[9px] font-mono text-neutral-400">Vibe: {task.vibeRequired}</span>
                  </div>
                </div>
                
                <button
                  id={`db-complete-task-btn-${task.id}`}
                  onClick={() => {
                    setTasks(prev => prev.map(t => t.id === task.id ? { ...t, completed: true } : t));
                  }}
                  className="p-2 rounded-xl bg-neutral-900 border border-white/5 hover:border-indigo-500/30 text-neutral-400 hover:text-indigo-400 transition-all cursor-pointer"
                  title="Mark Completed"
                >
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* 4. Historic Sync Sessions Timeline */}
      <RecentSessions
        sessions={sessions}
        deleteSession={deleteSession}
        isDarkMode={isDarkMode}
      />

      {/* Manual Focus Session Logger Modal overlay */}
      <AnimatePresence>
        {showLogSessionModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Dark glass backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowLogSessionModal(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-md"
            />

            {/* Modal Dialog Body */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="p-8 rounded-3xl border border-white/10 bg-neutral-950 text-white max-w-md w-full relative z-10 shadow-2xl space-y-6"
            >
              {/* Close Button */}
              <button 
                onClick={() => setShowLogSessionModal(false)}
                className="absolute top-4 right-4 p-1 rounded-lg hover:bg-white/5 text-neutral-500 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <h3 className="font-display text-lg font-bold">Focus Sprint Logged!</h3>
                </div>
                <p className="text-xs text-neutral-400 leading-relaxed">
                  Excellent work synchronizing your bio-energy block. Document your post-sprint session parameters to archive the record.
                </p>
              </div>

              <form onSubmit={handleLogSessionSubmit} className="space-y-4">
                {/* Custom Session Rating (Stars Selector) */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold uppercase text-neutral-400 tracking-wider">
                    Rate session focus intensity
                  </label>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((starValue) => (
                      <button
                        key={starValue}
                        type="button"
                        onClick={() => setSessionRating(starValue)}
                        className="p-1 hover:scale-110 transition-transform cursor-pointer"
                      >
                        <Star 
                          className={`w-6 h-6 ${
                            starValue <= sessionRating 
                              ? 'text-amber-400 fill-amber-400/20' 
                              : 'text-neutral-700'
                          }`} 
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Session Notes Input */}
                <div className="space-y-2">
                  <label className="block text-[10px] font-bold uppercase text-neutral-400 tracking-wider">
                    Somatic Review Notes
                  </label>
                  <textarea
                    id="premium-modal-notes"
                    required
                    rows={3}
                    value={sessionNotes}
                    onChange={(e) => setSessionNotes(e.target.value)}
                    placeholder="e.g. Cleared backend routing files. Mental clarity was excellent, felt highly steady."
                    className="w-full p-3 rounded-xl border border-white/5 bg-neutral-900 text-white placeholder-neutral-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-xs"
                  />
                </div>

                {/* Modal actions */}
                <div className="flex gap-3 pt-2">
                  <button
                    id="submit-session-modal-btn"
                    type="submit"
                    className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all shadow-lg shadow-indigo-600/15 cursor-pointer"
                  >
                    Archive Sync Record
                  </button>
                  <button
                    id="skip-session-modal-btn"
                    type="button"
                    onClick={() => setShowLogSessionModal(false)}
                    className="px-5 py-3 rounded-xl border border-white/5 bg-neutral-900 text-neutral-300 hover:text-white hover:bg-neutral-850 transition-all text-xs font-semibold cursor-pointer"
                  >
                    Skip
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
