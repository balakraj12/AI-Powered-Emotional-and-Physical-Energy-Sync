import React from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Activity, Target, ChevronRight, CheckSquare } from 'lucide-react';
import { Task } from '../../types';

interface ProductivityCardProps {
  productivityScore: number;
  tasks: Task[];
  isDarkMode: boolean;
}

export default function ProductivityCard({
  productivityScore,
  tasks,
  isDarkMode
}: ProductivityCardProps) {
  const navigate = useNavigate();
  const completedCount = tasks.filter(t => t.completed).length;
  const totalCount = tasks.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="p-6 rounded-3xl border border-white/5 bg-neutral-900/30 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] flex flex-col justify-between h-full relative overflow-hidden group"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none group-hover:scale-125 transition-transform duration-700" />

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Target className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 font-mono">
              Productivity Vector
            </h3>
          </div>
          <span className="text-[10px] font-mono font-bold text-neutral-500 uppercase tracking-widest bg-white/5 px-2 py-0.5 rounded border border-white/5">
            OUTPUT
          </span>
        </div>

        <p className="text-xs text-neutral-400 mb-6 leading-relaxed">
          Aggregated milestone velocity. Based on overall somatic task fulfillment and planner throughput.
        </p>

        {/* Large Productivity Score and Circle */}
        <div className="flex items-end justify-between py-2 mb-6">
          <div className="space-y-1">
            <span className="text-xs font-mono font-bold text-neutral-500 uppercase tracking-wider">THROUGHPUT</span>
            <div className="flex items-baseline gap-1">
              <motion.span 
                key={productivityScore}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-5xl font-black font-display text-emerald-400"
              >
                {productivityScore}%
              </motion.span>
            </div>
          </div>

          <div className="text-right space-y-1">
            <span className="text-[10px] font-mono font-bold text-neutral-500 uppercase tracking-wider">MILESTONES</span>
            <p className="text-sm font-semibold text-white font-mono flex items-center justify-end gap-1.5">
              <CheckSquare className="w-4 h-4 text-emerald-400" />
              <span>{completedCount} / {totalCount}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Action panel & interactive links */}
      <div className="space-y-4 relative z-10 mt-auto">
        {/* Visual Progress Bar */}
        <div className="p-4 rounded-2xl bg-neutral-950/50 border border-white/5 space-y-2">
          <div className="flex justify-between items-center text-[10px] font-mono text-neutral-500">
            <span>Milestone Completion</span>
            <span className="text-emerald-400 font-bold">{totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0}%</span>
          </div>
          <div className="w-full h-1.5 bg-neutral-900 rounded-full overflow-hidden border border-white/5">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${totalCount > 0 ? (completedCount / totalCount) * 100 : 0}%` }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
            />
          </div>
        </div>

        {/* Navigation Button */}
        <motion.button
          id="productivity-planner-link"
          onClick={() => navigate('/planner')}
          whileHover={{ x: 3, backgroundColor: 'rgba(255, 255, 255, 0.05)' }}
          className="w-full py-3 px-4 rounded-xl border border-white/5 bg-white/[0.02] flex items-center justify-between text-xs font-semibold text-neutral-300 hover:text-white transition-all cursor-pointer group/btn"
        >
          <span>Align planner backlog</span>
          <ChevronRight className="w-4 h-4 text-neutral-500 group-hover/btn:text-white group-hover/btn:translate-x-1 transition-all" />
        </motion.button>
      </div>
    </motion.div>
  );
}
