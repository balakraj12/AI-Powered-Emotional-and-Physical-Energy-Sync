import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, Brain, Clock, ChevronRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { EmotionalState } from '../../types';

interface SmartRecommendationsProps {
  currentEmotion: EmotionalState;
  currentPhysical: number;
  isDarkMode: boolean;
}

interface RecommendationItem {
  id: string;
  category: 'Focus Sprint' | 'Somatic Rest' | 'Workload Mapping' | 'Calm Reset';
  title: string;
  desc: string;
  actionableStep: string;
  timeEstimate: string;
  badgeStyle: string;
  borderColor: string;
}

const GET_RECOMMENDATIONS = (emotion: EmotionalState, physical: number): RecommendationItem[] => {
  const list: RecommendationItem[] = [];

  if (emotion === 'Stressed') {
    list.push({
      id: 'rec-1',
      category: 'Calm Reset',
      title: 'Engage 4-4-4 Box Breathing Cycle',
      desc: 'Soma diagnostics indicate elevated cortisol index. Re-establish pulmonary balance to restore focused alpha-waves.',
      actionableStep: 'Click "Activate Box Breathing" on the Somatic Calmer card to begin calibration.',
      timeEstimate: '4 Min',
      badgeStyle: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
      borderColor: 'border-rose-500/20'
    });
    list.push({
      id: 'rec-2',
      category: 'Workload Mapping',
      title: 'Postpone High-Refactor Coding Sprints',
      desc: 'Cognitive state is volatile. Re-align planner targets toward simple proofing or review sessions.',
      actionableStep: 'Re-sort planner priority targets by "Low Energy" filters to resume steady progress.',
      timeEstimate: '15 Min',
      badgeStyle: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      borderColor: 'border-indigo-500/20'
    });
  } else if (emotion === 'Tired' || physical <= 4) {
    list.push({
      id: 'rec-1',
      category: 'Somatic Rest',
      title: 'Somatic Hydration & Posture Calibration',
      desc: 'Bodily fuel index is depleted. Micro-muscle stiffness is compounding. Stand, hydrate, and stretch.',
      actionableStep: 'Engage in a 5-minute offline physical stretch away from screen luminance.',
      timeEstimate: '5 Min',
      badgeStyle: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
      borderColor: 'border-amber-500/20'
    });
    list.push({
      id: 'rec-2',
      category: 'Workload Mapping',
      title: 'Complete Low-Energy Backlog Tickets',
      desc: 'Save precious cognitive energy. Clean up admin backlogs, reply to team threads, or review documentation.',
      actionableStep: 'Open the Somatic Planner and complete low-intensity administrator tasks.',
      timeEstimate: '20 Min',
      badgeStyle: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      borderColor: 'border-indigo-500/20'
    });
  } else if (emotion === 'Focused' || emotion === 'Energetic') {
    list.push({
      id: 'rec-1',
      category: 'Focus Sprint',
      title: 'Initiate High-Volume Architecture Refactor',
      desc: 'Neural coherence is exceptional (Beta/Gamma peaks). Excellent window for complex data mapping or routing design.',
      actionableStep: 'Launch the Deep Work Timer on a 25-minute sprint to tackle heavy logic blocks.',
      timeEstimate: '25 Min',
      badgeStyle: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
      borderColor: 'border-emerald-500/20'
    });
    list.push({
      id: 'rec-2',
      category: 'Workload Mapping',
      title: 'Establish SaaS API Schema Mapping',
      desc: 'System flow state is stabilized. Design database endpoints and schemas with deep confidence.',
      actionableStep: 'Open the Somatic Planner and tackle the "Define SaaS database schemas" milestone.',
      timeEstimate: '45 Min',
      badgeStyle: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      borderColor: 'border-indigo-500/20'
    });
  } else {
    // Calm / Normal
    list.push({
      id: 'rec-1',
      category: 'Focus Sprint',
      title: 'Reflective System Design Review',
      desc: 'Mind is quiet and receptive (steady alpha state). Ideal for structural verification and team alignment planning.',
      actionableStep: 'Initiate a focused documentation review session block.',
      timeEstimate: '15 Min',
      badgeStyle: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
      borderColor: 'border-cyan-500/20'
    });
    list.push({
      id: 'rec-2',
      category: 'Workload Mapping',
      title: 'Draft Structural Specification Files',
      desc: 'Steady intellectual bandwidth. Document product design architecture or outline SaaS workflows.',
      actionableStep: 'Draft a 1-page markdown outline detailing current sprint deliverables.',
      timeEstimate: '30 Min',
      badgeStyle: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
      borderColor: 'border-indigo-500/20'
    });
  }

  return list;
};

export default function SmartRecommendations({
  currentEmotion,
  currentPhysical,
  isDarkMode
}: SmartRecommendationsProps) {
  const recommendations = GET_RECOMMENDATIONS(currentEmotion, currentPhysical);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
      className="p-6 rounded-3xl border border-white/5 bg-neutral-900/30 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] flex flex-col justify-between h-full relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Sparkles className="w-4 h-4 text-indigo-400" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 font-mono">
              Smart Recommendations
            </h3>
          </div>
          <span className="text-[10px] font-mono font-bold text-neutral-500 uppercase tracking-widest bg-white/5 px-2 py-0.5 rounded border border-white/5">
            SOMATIC COHERENCE
          </span>
        </div>

        <p className="text-xs text-neutral-400 leading-relaxed">
          Dynamic alignment directives computed live from subjective somatic tracking, ensuring high-productivity flow with safe pacing.
        </p>

        {/* Dynamic Glass cards list */}
        <div className="space-y-3 pt-2">
          {recommendations.map((rec) => (
            <motion.div
              key={rec.id}
              whileHover={{ y: -2, backgroundColor: 'rgba(255, 255, 255, 0.04)' }}
              className={`p-4 rounded-2xl bg-neutral-950/40 border ${rec.borderColor} transition-all space-y-3`}
            >
              <div className="flex justify-between items-start gap-4">
                <div className="space-y-1">
                  <span className={`text-[9px] font-mono font-bold border px-2 py-0.5 rounded-full uppercase ${rec.badgeStyle}`}>
                    {rec.category}
                  </span>
                  <h4 className="text-xs font-bold text-white leading-snug mt-1.5">
                    {rec.title}
                  </h4>
                </div>

                <div className="flex items-center gap-1 text-[10px] text-neutral-500 font-mono bg-white/5 px-2 py-1 rounded border border-white/5 whitespace-nowrap">
                  <Clock className="w-3 h-3 text-indigo-400" />
                  <span>{rec.timeEstimate}</span>
                </div>
              </div>

              <p className="text-[11px] leading-relaxed text-neutral-400">
                {rec.desc}
              </p>

              <div className="p-2.5 rounded-xl bg-neutral-950/60 border border-white/5 flex gap-2 items-start">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <p className="text-[10px] text-neutral-400 font-mono leading-relaxed">
                  <span className="text-white font-bold">Action Directive:</span> {rec.actionableStep}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
