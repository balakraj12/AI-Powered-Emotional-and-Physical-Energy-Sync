import React from 'react';
import { motion } from 'motion/react';
import { Brain, Sparkles, AlertCircle } from 'lucide-react';
import { EmotionalState } from '../../types';

interface EmotionCardProps {
  currentEmotion: EmotionalState;
  setCurrentEmotion: (val: EmotionalState) => void;
  isDarkMode: boolean;
}

const EMOTIONS_CONFIG: {
  state: EmotionalState;
  emoji: string;
  color: string;
  glow: string;
  bgActive: string;
  description: string;
}[] = [
  {
    state: 'Calm',
    emoji: '🌿',
    color: 'text-emerald-400',
    glow: 'shadow-emerald-500/20 border-emerald-500/30',
    bgActive: 'bg-emerald-500/10 text-emerald-300',
    description: 'Alpha waves active. Slow, deep respiration. Ideal for strategic ideation and deliberate proofing.'
  },
  {
    state: 'Focused',
    emoji: '🧠',
    color: 'text-indigo-400',
    glow: 'shadow-indigo-500/20 border-indigo-500/30',
    bgActive: 'bg-indigo-500/10 text-indigo-300',
    description: 'Beta wave resonance. High spatial focus and attention filtering. Lock in cognitive blocks.'
  },
  {
    state: 'Energetic',
    emoji: '🚀',
    color: 'text-cyan-400',
    glow: 'shadow-cyan-500/20 border-cyan-500/30',
    bgActive: 'bg-cyan-500/10 text-cyan-300',
    description: 'Gamma burst. Peak physical and intellectual throughput. Excellent for complex architectural sprints.'
  },
  {
    state: 'Stressed',
    emoji: '⚡',
    color: 'text-rose-400',
    glow: 'shadow-rose-500/20 border-rose-500/30',
    bgActive: 'bg-rose-500/10 text-rose-300',
    description: 'High cortisol profile. Peripheral vision narrowed. Recommend short Box Breathing reset.'
  },
  {
    state: 'Tired',
    emoji: '🧘',
    color: 'text-amber-400',
    glow: 'shadow-amber-500/20 border-amber-500/30',
    bgActive: 'bg-amber-500/10 text-amber-300',
    description: 'Delta/Theta slide. Depleted neural buffer. Align low-energy administration milestones or rest.'
  }
];

export default function EmotionCard({
  currentEmotion,
  setCurrentEmotion,
  isDarkMode
}: EmotionCardProps) {
  const activeConfig = EMOTIONS_CONFIG.find(e => e.state === currentEmotion) || EMOTIONS_CONFIG[1];

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="p-6 rounded-3xl border border-white/5 bg-neutral-900/30 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] flex flex-col justify-between h-full relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
      
      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Brain className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 font-mono">
              Emotional Mapping
            </h3>
          </div>
          <span className="text-[10px] font-mono font-bold bg-white/5 px-2 py-0.5 rounded text-neutral-400 border border-white/5">
            SOMA STATE
          </span>
        </div>

        <p className="text-xs text-neutral-400 mb-6 leading-relaxed">
          Calibrate your subjective cognitive vibes. This dynamically re-maps your Focus Quotient, priority workloads, and rest suggestions.
        </p>

        {/* Dynamic Selector Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-5 md:grid-cols-2 lg:grid-cols-5 gap-2.5 mb-6">
          {EMOTIONS_CONFIG.map((item) => {
            const isActive = currentEmotion === item.state;
            return (
              <motion.button
                id={`premium-emotion-${item.state}`}
                key={item.state}
                onClick={() => setCurrentEmotion(item.state)}
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={{ scale: 0.97 }}
                className={`p-3 rounded-2xl border text-left flex flex-col justify-between h-[84px] transition-all cursor-pointer ${
                  isActive
                    ? `bg-neutral-950 border-white/15 shadow-xl ${item.glow}`
                    : 'bg-neutral-900/40 border-white/5 hover:border-white/10 hover:bg-neutral-900/60 text-neutral-400'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-xl filter drop-shadow-[0_2px_8px_rgba(0,0,0,0.2)]">{item.emoji}</span>
                  {isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
                  )}
                </div>
                <span className={`text-[11px] font-bold tracking-tight transition-colors ${isActive ? 'text-white font-extrabold' : 'text-neutral-400'}`}>
                  {item.state}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Active Emotion Summary Panel */}
      <motion.div
        key={currentEmotion}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-auto p-4 rounded-2xl bg-neutral-950/50 border border-white/5 relative z-10 flex gap-3 items-start"
      >
        <div className="mt-0.5 p-1.5 rounded-lg bg-neutral-900 text-neutral-400">
          <Sparkles className={`w-3.5 h-3.5 ${activeConfig.color} animate-pulse`} />
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-white font-mono">{activeConfig.state} Vibe</span>
            <span className="text-[10px] text-neutral-500">•</span>
            <span className="text-[9px] font-mono text-neutral-400 uppercase tracking-widest">Calculated Coherence</span>
          </div>
          <p className="text-[11px] leading-relaxed text-neutral-400">
            {activeConfig.description}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
