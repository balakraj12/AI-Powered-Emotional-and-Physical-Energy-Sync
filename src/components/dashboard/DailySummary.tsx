import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Calendar, Zap, Flame, Clock, CheckCircle } from 'lucide-react';
import { UserProfile, Task, SyncSession } from '../../types';

interface DailySummaryProps {
  user: UserProfile;
  sessions: SyncSession[];
  tasks: Task[];
  isDarkMode: boolean;
  focusScore: number;
  productivityScore: number;
}

export default function DailySummary({
  user,
  sessions,
  tasks,
  isDarkMode,
  focusScore,
  productivityScore
}: DailySummaryProps) {
  const completedToday = tasks.filter(t => t.completed).length;
  const pendingTasks = tasks.filter(t => !t.completed).length;
  const totalTasks = tasks.length;
  const completionRate = totalTasks > 0 ? Math.round((completedToday / totalTasks) * 100) : 0;

  // Calculate total focus hours
  const totalHours = (user.totalMinutesSynced / 60).toFixed(1);

  const cardVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' as any } }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08
      }
    }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-400" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-neutral-400">
            Somatic Workspace Index
          </h2>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-neutral-900/40 border border-white/5 text-[10px] text-neutral-400 font-mono backdrop-blur-md">
          <Calendar className="w-3 h-3 text-indigo-400" />
          <span>Sync Status: ACTIVE</span>
        </div>
      </div>

      {/* Hero Welcome Banner */}
      <motion.div
        variants={cardVariants}
        className="relative overflow-hidden p-6 rounded-3xl border border-white/5 bg-neutral-900/30 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] flex flex-col md:flex-row justify-between items-start md:items-center gap-6"
      >
        {/* Neon decorative background glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px] -mr-20 -mt-20 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-cyan-500/5 rounded-full blur-[60px] -ml-20 -mb-20 pointer-events-none" />

        <div className="space-y-2 relative z-10">
          <h1 className="font-sans text-xl md:text-2xl font-semibold tracking-tight text-white flex items-center gap-2">
            Welcome back, <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent font-bold">{user.username}</span>
          </h1>
          <p className="text-xs text-neutral-400 max-w-xl leading-relaxed">
            Your bio-electric rhythm is fully calibrated. Today, you have completed <span className="text-indigo-400 font-bold">{completedToday} of {totalTasks} targets</span>. Maintain your current posture and deep focus block.
          </p>
        </div>

        {/* Dynamic metrics group */}
        <div className="flex flex-wrap gap-4 relative z-10 w-full md:w-auto">
          {/* Active Streak */}
          <motion.div
            whileHover={{ y: -3 }}
            className="flex-1 md:flex-none px-4 py-3 rounded-2xl bg-neutral-950/40 border border-white/5 min-w-[110px] text-center backdrop-blur-md"
          >
            <div className="flex items-center justify-center gap-1 text-amber-500 mb-1">
              <Flame className="w-4 h-4 fill-amber-500/20" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">Streak</span>
            </div>
            <span className="text-xl font-extrabold text-white font-mono">{user.currentStreak} <span className="text-xs font-normal text-neutral-400">days</span></span>
          </motion.div>

          {/* Sync Time */}
          <motion.div
            whileHover={{ y: -3 }}
            className="flex-1 md:flex-none px-4 py-3 rounded-2xl bg-neutral-950/40 border border-white/5 min-w-[110px] text-center backdrop-blur-md"
          >
            <div className="flex items-center justify-center gap-1 text-cyan-400 mb-1">
              <Clock className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">Synced</span>
            </div>
            <span className="text-xl font-extrabold text-white font-mono">{totalHours} <span className="text-xs font-normal text-neutral-400">hrs</span></span>
          </motion.div>

          {/* Completion Score */}
          <motion.div
            whileHover={{ y: -3 }}
            className="flex-1 md:flex-none px-4 py-3 rounded-2xl bg-neutral-950/40 border border-white/5 min-w-[110px] text-center backdrop-blur-md"
          >
            <div className="flex items-center justify-center gap-1 text-indigo-400 mb-1">
              <CheckCircle className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">Completed</span>
            </div>
            <span className="text-xl font-extrabold text-white font-mono">{completionRate}%</span>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}
