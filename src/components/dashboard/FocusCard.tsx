import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Brain, Activity, Compass, TrendingUp } from 'lucide-react';

interface FocusCardProps {
  focusScore: number;
  currentEmotion: string;
  isDarkMode: boolean;
}

export default function FocusCard({
  focusScore,
  currentEmotion,
  isDarkMode
}: FocusCardProps) {
  // SVG Ring values
  const radius = 54;
  const stroke = 8;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDashoffset = circumference - (focusScore / 100) * circumference;

  // Set color profile based on score
  const getScoreColor = (score: number) => {
    if (score >= 85) return { color: 'text-emerald-400', stroke: '#10b981', glow: 'from-emerald-500/20' };
    if (score >= 65) return { color: 'text-indigo-400', stroke: '#6366f1', glow: 'from-indigo-500/20' };
    if (score >= 45) return { color: 'text-amber-400', stroke: '#f59e0b', glow: 'from-amber-500/20' };
    return { color: 'text-rose-400', stroke: '#f43f5e', glow: 'from-rose-500/20' };
  };

  const scoreTheme = getScoreColor(focusScore);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.05 }}
      className="p-6 rounded-3xl border border-white/5 bg-neutral-900/30 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] flex flex-col justify-between h-full relative overflow-hidden group"
    >
      <div className={`absolute -right-12 -top-12 w-32 h-32 bg-gradient-to-br ${scoreTheme.glow} to-transparent rounded-full blur-2xl pointer-events-none group-hover:scale-125 transition-transform duration-700`} />
      
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 animate-pulse">
              <Compass className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 font-mono">
              Focus Quotient
            </h3>
          </div>
          <span className="text-[10px] font-mono font-bold text-neutral-500 flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-emerald-400" /> RES-COEF
          </span>
        </div>

        <p className="text-xs text-neutral-400 mb-6 leading-relaxed">
          Dynamic indicator of mental stability, task attention, and cognitive efficiency.
        </p>

        {/* Dial & Center Value */}
        <div className="flex flex-col items-center justify-center py-6 relative">
          <div className="relative w-36 h-36 flex items-center justify-center">
            {/* Ambient Background Pulse Circle */}
            <motion.div 
              animate={{ 
                scale: [1, 1.04, 1],
                opacity: [0.15, 0.25, 0.15]
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: "easeInOut"
              }}
              style={{ borderColor: scoreTheme.stroke }}
              className="absolute inset-2 rounded-full border border-dashed opacity-20 pointer-events-none"
            />

            <svg className="w-full h-full transform -rotate-90">
              {/* Outer Track */}
              <circle
                cx="72"
                cy="72"
                r={normalizedRadius}
                stroke="rgba(255,255,255,0.03)"
                strokeWidth={stroke}
                fill="transparent"
              />
              {/* Progress Indicator */}
              <motion.circle
                cx="72"
                cy="72"
                r={normalizedRadius}
                stroke={scoreTheme.stroke}
                strokeWidth={stroke}
                fill="transparent"
                strokeDasharray={circumference}
                initial={{ strokeDashoffset: circumference }}
                animate={{ strokeDashoffset }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
                strokeLinecap="round"
              />
            </svg>

            {/* Central Score Node */}
            <div className="absolute flex flex-col items-center justify-center">
              <motion.span 
                key={focusScore}
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className={`text-4xl font-extrabold font-mono tracking-tight ${scoreTheme.color}`}
              >
                {focusScore}
              </motion.span>
              <span className="text-[9px] uppercase font-bold text-neutral-500 font-mono tracking-widest mt-0.5">
                INDEX
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Somatic Read-out Status */}
      <div className="mt-auto p-4 rounded-2xl bg-neutral-950/50 border border-white/5 relative z-10">
        <div className="flex justify-between items-center text-xs">
          <span className="text-neutral-500 font-mono font-medium">Cognitive Load</span>
          <span className={`font-bold font-mono ${scoreTheme.color}`}>
            {focusScore >= 85 ? 'Highly Coherent' :
             focusScore >= 65 ? 'Stabilized Focus' :
             focusScore >= 45 ? 'Moderately Active' : 'Fatigued State'}
          </span>
        </div>
        
        {/* Tiny visual battery/gauge line */}
        <div className="w-full h-1 bg-neutral-900 rounded-full mt-2 overflow-hidden border border-white/5">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: `${focusScore}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            style={{ backgroundColor: scoreTheme.stroke }}
            className="h-full rounded-full shadow-[0_0_8px_rgba(99,102,241,0.5)]"
          />
        </div>
      </div>
    </motion.div>
  );
}
