import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Lightbulb, Sparkles, CheckCircle2, Play, Timer, Heart, Zap, RefreshCw } from 'lucide-react';
import { EmotionalState, SmartInsight, UserProfile } from '../types';

interface InsightsProps {
  currentEmotion: EmotionalState;
  currentPhysical: number;
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  isDarkMode: boolean;
}

export default function Insights({ currentEmotion, currentPhysical, user, setUser, isDarkMode }: InsightsProps) {
  const [runningRoutineId, setRunningRoutineId] = useState<string | null>(null);
  const [routineSeconds, setRoutineSeconds] = useState(0);
  const [completedMsg, setCompletedMsg] = useState('');

  // Initial generated list of insights
  const [insights, setInsights] = useState<SmartInsight[]>([
    {
      id: 'ins-1',
      category: 'productivity',
      title: 'Optimal Strategic Flow Sync',
      description: 'Your physical energy is high and mind is focused. This is the optimal window to resolve high-complexity architecture design or backlog sprint plans.',
      actionableStep: 'Schedule a 45-minute distraction-free coding session.',
      estimatedTime: '45 mins',
      completed: false
    },
    {
      id: 'ins-2',
      category: 'wellness',
      title: 'Box Breathing Stress Release',
      description: 'Logged elevated emotional tension. Taking a deliberate somatic rest reduces heart rate and calms cognitive background noise.',
      actionableStep: 'Perform a 4-second box breathing loop (Inhale, Hold, Exhale).',
      estimatedTime: '4 mins',
      completed: false
    },
    {
      id: 'ins-3',
      category: 'exercise',
      title: 'Screen-Free Somatic Recharge',
      description: 'Logged moderate physical energy fatigue. A brief screenless walks improves circulation, aligns natural sleep pressures, and decreases mental strain.',
      actionableStep: 'Stand up and perform light stretching or walk without looking at screens.',
      estimatedTime: '10 mins',
      completed: false
    }
  ]);

  const handleToggleCompleted = (id: string) => {
    setInsights(prev => prev.map(ins => {
      if (ins.id === id) {
        const nextState = !ins.completed;
        if (nextState) {
          // Add stats
          setUser(u => ({ ...u, totalMinutesSynced: u.totalMinutesSynced + 10 }));
        }
        return { ...ins, completed: nextState };
      }
      return ins;
    }));
  };

  const handleStartRoutine = (insight: SmartInsight) => {
    if (runningRoutineId) return;
    setRunningRoutineId(insight.id);
    setRoutineSeconds(5);

    const interval = setInterval(() => {
      setRoutineSeconds(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setRunningRoutineId(null);
          handleToggleCompleted(insight.id);
          setCompletedMsg(`Successfully performed routine: "${insight.title}"! +10 focus minutes added.`);
          setTimeout(() => setCompletedMsg(''), 4000);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  return (
    <div className="space-y-8 pb-10">
      
      {/* Dynamic cognitive assistant card */}
      <div className={`p-6 rounded-3xl border overflow-hidden relative flex flex-col md:flex-row justify-between items-start md:items-center ${
        isDarkMode ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200'
      }`}>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-indigo-400 font-semibold text-xs uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" /> Synapse Cognitive Coach
          </div>
          <h2 className="font-display text-xl font-bold">Personalized Optimization Synthesis</h2>
          <p className="text-xs text-neutral-400 max-w-xl">
            Currently analyzing biological rhythms representing: <span className="font-bold text-indigo-400">{currentEmotion}</span> mind with <span className="font-bold text-cyan-400">{currentPhysical}/10</span> stamina.
          </p>
        </div>

        {/* Dynamic status */}
        <div className="mt-4 md:mt-0 px-4 py-2.5 rounded-xl bg-neutral-950/20 text-xs font-mono border border-neutral-800 flex items-center gap-2 text-indigo-400">
          <span className="h-2 w-2 rounded-full bg-indigo-500 animate-ping" />
          <span>Real-time model: Offline-Local-v2</span>
        </div>
      </div>

      {completedMsg && (
        <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-emerald-500 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {completedMsg}
        </div>
      )}

      {/* Routine countdown display */}
      {runningRoutineId && (
        <div className="p-6 rounded-3xl border border-indigo-500/20 bg-indigo-500/5 flex flex-col items-center justify-center text-center">
          <RefreshCw className="w-6 h-6 animate-spin text-indigo-500 mb-3" />
          <h4 className="text-sm font-bold">Performing Active Somatic Aligning Routine...</h4>
          <p className="text-xs text-neutral-400 mt-1">Sustaining physiological resonance focus for {routineSeconds}s.</p>
        </div>
      )}

      {/* Insights Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {insights.map((ins) => (
          <div 
            key={ins.id}
            className={`p-6 rounded-3xl border flex flex-col justify-between min-h-[300px] transition-all duration-300 ${
              ins.completed 
                ? 'opacity-60 bg-neutral-950/20 border-neutral-900/40' 
                : isDarkMode 
                ? 'bg-neutral-900/40 border-neutral-800 hover:border-indigo-500/20' 
                : 'bg-white border-neutral-200 hover:border-indigo-500/20'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className={`text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                  ins.category === 'productivity' ? 'bg-indigo-500/10 text-indigo-400' :
                  ins.category === 'wellness' ? 'bg-rose-500/10 text-rose-400' :
                  'bg-amber-500/10 text-amber-400'
                }`}>
                  {ins.category}
                </span>
                <span className="text-[10px] text-neutral-500 font-mono font-bold flex items-center gap-1">
                  <Timer className="w-3.5 h-3.5" /> {ins.estimatedTime}
                </span>
              </div>

              <h4 className="font-bold text-sm mb-2">{ins.title}</h4>
              <p className="text-xs text-neutral-400 leading-relaxed mb-4">{ins.description}</p>
            </div>

            <div className="border-t border-neutral-800/10 dark:border-neutral-900 pt-4 mt-4 space-y-3">
              <div className="flex items-start gap-2">
                <Lightbulb className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                <p className="text-[11px] text-neutral-400 italic font-semibold leading-normal">{ins.actionableStep}</p>
              </div>

              <div className="flex gap-2">
                {!ins.completed && (
                  <button
                    id={`btn-execute-ins-${ins.id}`}
                    onClick={() => handleStartRoutine(ins)}
                    disabled={!!runningRoutineId}
                    className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-600/30 text-white text-xs font-bold shadow-md transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Play className="w-3 h-3" /> Perform Routine
                  </button>
                )}
                <button
                  id={`btn-complete-ins-${ins.id}`}
                  onClick={() => handleToggleCompleted(ins.id)}
                  className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    ins.completed 
                      ? 'bg-emerald-600 border-emerald-600 text-white' 
                      : isDarkMode 
                      ? 'bg-neutral-950 border-neutral-850 hover:bg-neutral-900 text-neutral-300' 
                      : 'bg-neutral-50 border-neutral-200 hover:bg-neutral-100 text-neutral-700'
                  }`}
                >
                  {ins.completed ? 'Completed' : 'Dismiss / Mark'}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
}
