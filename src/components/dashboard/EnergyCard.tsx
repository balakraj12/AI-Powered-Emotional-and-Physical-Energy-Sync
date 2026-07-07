import React from 'react';
import { motion, useAnimation } from 'motion/react';
import { Activity, Flame, Zap, ShieldAlert } from 'lucide-react';

interface EnergyCardProps {
  currentPhysical: number;
  setCurrentPhysical: (val: number) => void;
  isDarkMode: boolean;
}

const GET_ENERGY_DIAGNOSTIC = (level: number) => {
  if (level >= 9) return { label: 'Peak Stamina', style: 'text-cyan-400', desc: 'Soma is fully charged. Excellent respiratory capacity, fast synaptic reflexes, and maximum memory buffer.', icon: Zap };
  if (level >= 7) return { label: 'Optimal Alertness', style: 'text-emerald-400', desc: 'Physiologically balanced. Heart rate variability is steady. Aligned for deep analytical cycles.', icon: Activity };
  if (level >= 5) return { label: 'Steady Capacity', style: 'text-indigo-400', desc: 'Standard operating level. Capable of sustainable administrative blocks. Maintain periodic posture checks.', icon: Activity };
  if (level >= 3) return { label: 'Somatic Strain', style: 'text-amber-400', desc: 'Elevated muscle tension or fatigue detected. Take a 5-minute movement break and complete water syncing.', icon: Flame };
  return { label: 'Critical Depletion', style: 'text-rose-400', desc: 'Severe neural battery drain. Cognitive lock compromised. Highly recommend closing work and hydrating/sleeping.', icon: ShieldAlert };
};

export default function EnergyCard({
  currentPhysical,
  setCurrentPhysical,
  isDarkMode
}: EnergyCardProps) {
  const diagnostic = GET_ENERGY_DIAGNOSTIC(currentPhysical);
  const DiagnosticIcon = diagnostic.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.15 }}
      className="p-6 rounded-3xl border border-white/5 bg-neutral-900/30 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] flex flex-col justify-between h-full relative overflow-hidden group"
    >
      <div className="absolute top-0 left-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 animate-pulse">
              <Activity className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 font-mono">
              Physical Stamina
            </h3>
          </div>
          <span className="text-[10px] font-mono font-bold text-neutral-500 uppercase tracking-widest bg-white/5 px-2 py-0.5 rounded border border-white/5">
            SOMATIC ENGINE
          </span>
        </div>

        <p className="text-xs text-neutral-400 mb-6 leading-relaxed">
          Log subjective somatic readiness, physical rest levels, and muscle fatigue indicators to auto-align deep workloads.
        </p>

        {/* Energy Scale Value Display */}
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-mono text-neutral-500 uppercase font-bold tracking-wider">FATIGUED</span>
          <span className="text-3xl font-black font-mono text-white tracking-tighter">
            {currentPhysical}<span className="text-xs text-neutral-500 font-normal">/10</span>
          </span>
          <span className="text-[10px] font-mono text-neutral-500 uppercase font-bold tracking-wider">OPTIMAL</span>
        </div>

        {/* Custom Glowing Slider */}
        <div className="relative py-4">
          {/* Active track bar gradient */}
          <div className="absolute top-1/2 left-0 right-0 h-1 bg-neutral-950 rounded-full -translate-y-1/2 overflow-hidden border border-white/5">
            <motion.div 
              style={{ width: `${(currentPhysical / 10) * 100}%` }}
              className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.4)]"
            />
          </div>

          <input
            id="premium-somatic-slider"
            type="range"
            min="1"
            max="10"
            step="1"
            value={currentPhysical}
            onChange={(e) => setCurrentPhysical(Number(e.target.value))}
            className="w-full h-8 opacity-0 relative z-20 cursor-pointer accent-cyan-500"
          />

          {/* Elegant Custom thumb position indicator on top of absolute line */}
          <div 
            style={{ left: `calc(${(currentPhysical / 10) * 100}% - 12px)` }}
            className="absolute top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-neutral-950 border-2 border-cyan-400 pointer-events-none flex items-center justify-center shadow-lg shadow-cyan-500/20"
          >
            <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
          </div>
        </div>
      </div>

      {/* Somatic diagnostic card */}
      <motion.div
        key={currentPhysical}
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mt-6 p-4 rounded-2xl bg-neutral-950/50 border border-white/5 relative z-10 flex gap-3 items-start"
      >
        <div className="mt-0.5 p-1.5 rounded-lg bg-neutral-900 text-neutral-400">
          <DiagnosticIcon className={`w-3.5 h-3.5 ${diagnostic.style} animate-pulse`} />
        </div>
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-bold text-white font-mono">{diagnostic.label}</span>
            <span className="text-[10px] text-neutral-500">•</span>
            <span className="text-[9px] font-mono text-neutral-400 uppercase tracking-widest">SOMA INDEX</span>
          </div>
          <p className="text-[11px] leading-relaxed text-neutral-400">
            {diagnostic.desc}
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}
