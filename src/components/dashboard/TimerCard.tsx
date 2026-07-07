import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Timer, Play, Pause, RotateCcw, Plus, Minus } from 'lucide-react';

interface TimerCardProps {
  timerDuration: number;
  setTimerDuration: React.Dispatch<React.SetStateAction<number>>;
  timerIsRunning: boolean;
  onTimerToggle: () => void;
  onTimerReset: () => void;
  formatTimerValue: (seconds: number) => string;
  isDarkMode: boolean;
}

export default function TimerCard({
  timerDuration,
  setTimerDuration,
  timerIsRunning,
  onTimerToggle,
  onTimerReset,
  formatTimerValue,
  isDarkMode
}: TimerCardProps) {
  
  // Custom helper to modify timer limits
  const adjustTimer = (amount: number) => {
    if (timerIsRunning) return;
    setTimerDuration(prev => Math.max(300, Math.min(7200, prev + amount)));
  };

  // Percent calculation
  const totalDuration = 1500; // 25 min default baseline
  const percentRemaining = (timerDuration / totalDuration) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.2 }}
      className="p-6 rounded-3xl border border-white/5 bg-neutral-900/30 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] flex flex-col justify-between h-full relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 w-full">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Timer className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 font-mono">
              Deep Work Timer
            </h3>
          </div>
          <span className="text-[10px] font-mono font-bold bg-indigo-500/10 text-indigo-400 px-2.5 py-0.5 rounded-full">
            COGNITIVE SPRINT
          </span>
        </div>

        <p className="text-xs text-neutral-400 mb-6 leading-relaxed">
          Establish isolated focus segments. Restrict interruptions to maintain high-throughput cognitive synchronization.
        </p>

        {/* Big digital timer display */}
        <div className="flex flex-col items-center justify-center py-6">
          <div className="relative flex items-center justify-center">
            {/* Pulsing ring indicator when timer is active */}
            <AnimatePresence>
              {timerIsRunning && (
                <motion.div
                  initial={{ scale: 0.95, opacity: 0.1 }}
                  animate={{ scale: [1, 1.15, 1], opacity: [0.1, 0.4, 0.1] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute inset-0 rounded-full border-2 border-indigo-500/20 pointer-events-none scale-105"
                />
              )}
            </AnimatePresence>

            <div className="text-center">
              <motion.h4 
                animate={timerIsRunning ? { scale: [1, 1.01, 1] } : {}}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className="text-5xl font-black font-mono tracking-tight text-white select-none filter drop-shadow-[0_0_12px_rgba(99,102,241,0.2)]"
              >
                {formatTimerValue(timerDuration)}
              </motion.h4>
              <p className="text-[10px] uppercase font-bold text-neutral-500 font-mono tracking-widest mt-1">
                {timerIsRunning ? 'SPRINT IN PROGRESS' : 'ENGINE READY'}
              </p>
            </div>
          </div>

          {/* Quick modifiers: Only visible when stopped */}
          <div className="flex items-center gap-4 mt-6 h-6">
            {!timerIsRunning && (
              <motion.div 
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex gap-2"
              >
                <button
                  id="timer-minus-5m"
                  onClick={() => adjustTimer(-300)}
                  className="p-1.5 rounded-lg border border-white/5 bg-neutral-900 hover:bg-neutral-850 hover:border-white/10 text-neutral-400 hover:text-white transition-all text-xs flex items-center justify-center cursor-pointer"
                  title="Remove 5 Minutes"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-mono text-neutral-500 font-semibold self-center">Adj. Interval</span>
                <button
                  id="timer-plus-5m"
                  onClick={() => adjustTimer(300)}
                  className="p-1.5 rounded-lg border border-white/5 bg-neutral-900 hover:bg-neutral-850 hover:border-white/10 text-neutral-400 hover:text-white transition-all text-xs flex items-center justify-center cursor-pointer"
                  title="Add 5 Minutes"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Control buttons */}
      <div className="flex items-center gap-3 w-full relative z-10 mt-auto pt-4">
        <motion.button
          id="timer-play-btn"
          onClick={onTimerToggle}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={`flex-1 py-3 px-4 rounded-xl text-xs font-extrabold uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer transition-all ${
            timerIsRunning
              ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-lg shadow-amber-600/10'
              : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/20'
          }`}
        >
          {timerIsRunning ? (
            <>
              <Pause className="w-3.5 h-3.5" />
              <span>Pause Sprint</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Engage Focus</span>
            </>
          )}
        </motion.button>

        <motion.button
          id="timer-refresh-btn"
          onClick={onTimerReset}
          whileHover={{ scale: 1.05, rotate: -45 }}
          whileTap={{ scale: 0.95 }}
          className="p-3 rounded-xl border border-white/5 bg-neutral-900 text-neutral-400 hover:text-white hover:border-white/10 transition-all cursor-pointer flex items-center justify-center"
          title="Reset Timer"
        >
          <RotateCcw className="w-4 h-4" />
        </motion.button>
      </div>
    </motion.div>
  );
}
