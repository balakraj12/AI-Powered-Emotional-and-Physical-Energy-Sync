import React, { useState } from 'react';
import { motion } from 'motion/react';
import { LineChart, BarChart2, PieChart, Sparkles, AlertCircle, Activity, TrendingUp } from 'lucide-react';
import { DailyLog, EmotionalState } from '../types';

interface AnalyticsProps {
  logs: DailyLog[];
  isDarkMode: boolean;
}

export default function Analytics({ logs, isDarkMode }: AnalyticsProps) {
  const [activeBarIndex, setActiveBarIndex] = useState<number | null>(null);
  const [selectedLogDay, setSelectedLogDay] = useState<DailyLog | null>(logs[0] || null);

  // Mapped emotional vibe ratios for display
  const emotionShare = [
    { name: 'Focused', percentage: 40, color: 'bg-indigo-500', fill: '#6366f1' },
    { name: 'Calm', percentage: 25, color: 'bg-emerald-500', fill: '#10b981' },
    { name: 'Energetic', percentage: 15, color: 'bg-cyan-500', fill: '#06b6d4' },
    { name: 'Tired', percentage: 12, color: 'bg-amber-500', fill: '#f59e0b' },
    { name: 'Stressed', percentage: 8, color: 'bg-rose-500', fill: '#f43f5e' },
  ];

  // Simulated Weekly Heatmap Data Grid (Days vs Hours)
  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const timeBlocks = ['09:00', '12:00', '15:00', '18:00', '21:00'];
  
  // Matrix representing cognitive intensity scores
  const heatmapData: Record<string, number[]> = {
    'Mon': [80, 95, 40, 60, 20],
    'Tue': [60, 85, 90, 70, 40],
    'Wed': [90, 95, 80, 50, 30],
    'Thu': [70, 80, 85, 90, 60],
    'Fri': [85, 90, 75, 40, 20],
    'Sat': [40, 50, 30, 45, 60],
    'Sun': [30, 40, 50, 40, 80]
  };

  const getHeatmapColor = (score: number) => {
    if (score >= 90) return 'bg-indigo-600 dark:bg-indigo-500';
    if (score >= 75) return 'bg-indigo-500/80 dark:bg-indigo-500/70';
    if (score >= 50) return 'bg-indigo-500/50 dark:bg-indigo-500/40';
    if (score >= 30) return 'bg-indigo-500/20 dark:bg-indigo-500/15';
    return 'bg-neutral-800/10 dark:bg-neutral-900';
  };

  return (
    <div className="space-y-8 pb-10">
      
      {/* Top statistics cards row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { title: 'Peak Resonance Vibe', val: 'Focused (40%)', desc: 'Highest cognitive capacity recorded.', icon: <Sparkles className="w-4 h-4 text-indigo-500" /> },
          { title: 'Average Focus index', val: '84/100', desc: 'Up 4% compared to prior 7 days.', icon: <Activity className="w-4 h-4 text-cyan-500" /> },
          { title: 'Weekly Productivity Coefficient', val: '78%', desc: 'Aligned backlog execution rate.', icon: <TrendingUp className="w-4 h-4 text-emerald-500" /> },
          { title: 'Somatic Stamina Ratio', val: '7.4/10', desc: 'Consistent circadian baseline.', icon: <BarChart2 className="w-4 h-4 text-amber-500" /> }
        ].map((stat, idx) => (
          <div key={idx} className={`p-5 rounded-2xl border ${isDarkMode ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200'}`}>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-neutral-400 font-bold uppercase tracking-wider">{stat.title}</span>
              <div className="p-1.5 rounded-lg bg-neutral-950/20">{stat.icon}</div>
            </div>
            <p className="text-xl font-bold font-display">{stat.val}</p>
            <p className="text-[10px] text-neutral-500 mt-1">{stat.desc}</p>
          </div>
        ))}
      </div>

      {/* Main Core Tracking Chart: Somatic Stamina vs Focus index */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Custom SVG Tracking Line/Area Chart (Left / Col-Span-8) */}
        <div className={`lg:col-span-8 p-6 rounded-3xl border flex flex-col justify-between min-h-[380px] ${
          isDarkMode ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200'
        }`}>
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="space-y-1">
                <span className="text-xs text-indigo-400 font-bold uppercase tracking-wider">Sync Chronology</span>
                <h3 className="font-display text-lg font-bold">Focus Quotient vs Physical Stamina</h3>
              </div>
              
              {/* Legends */}
              <div className="flex items-center gap-4 text-xs font-semibold">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                  <span className="text-neutral-400">Focus Score</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                  <span className="text-neutral-400">Physical Energy (x10)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive custom SVG coordinates projection chart */}
          <div className="relative h-60 mt-4 flex items-end">
            <svg className="w-full h-full" viewBox="0 0 700 240" preserveAspectRatio="none">
              {/* Definitions for Gradients */}
              <defs>
                <linearGradient id="focusGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6366f1" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="physGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              <line x1="0" y1="60" x2="700" y2="60" stroke={isDarkMode ? '#262626' : '#e5e5e5'} strokeWidth="1" strokeDasharray="4 4" />
              <line x1="0" y1="120" x2="700" y2="120" stroke={isDarkMode ? '#262626' : '#e5e5e5'} strokeWidth="1" strokeDasharray="4 4" />
              <line x1="0" y1="180" x2="700" y2="180" stroke={isDarkMode ? '#262626' : '#e5e5e5'} strokeWidth="1" strokeDasharray="4 4" />

              {/* Focus Area Gradient */}
              <path
                d="M 20 240 Q 110 50, 200 80 T 380 40 T 560 90 T 680 50 L 680 240 Z"
                fill="url(#focusGradient)"
              />
              {/* Focus Path */}
              <path
                d="M 20 240 Q 110 50, 200 80 T 380 40 T 560 90 T 680 50"
                fill="transparent"
                stroke="#6366f1"
                strokeWidth="3.5"
                strokeLinecap="round"
              />

              {/* Somatic Area Gradient */}
              <path
                d="M 20 240 Q 110 120, 200 110 T 380 140 T 560 100 T 680 120 L 680 240 Z"
                fill="url(#physGradient)"
              />
              {/* Somatic Path */}
              <path
                d="M 20 240 Q 110 120, 200 110 T 380 140 T 560 100 T 680 120"
                fill="transparent"
                stroke="#06b6d4"
                strokeWidth="3"
                strokeLinecap="round"
              />

              {/* Data points */}
              {[
                { x: 20, y: 150, val: 'Mon' },
                { x: 133, y: 70, val: 'Tue' },
                { x: 246, y: 90, val: 'Wed' },
                { x: 359, y: 55, val: 'Thu' },
                { x: 472, y: 105, val: 'Fri' },
                { x: 585, y: 95, val: 'Sat' },
                { x: 680, y: 65, val: 'Sun' }
              ].map((pt, i) => (
                <g key={i} className="group cursor-pointer">
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="5"
                    className="fill-indigo-500 stroke-neutral-950 dark:stroke-white group-hover:r-7 transition-all"
                  />
                  <circle
                    cx={pt.x}
                    cy={pt.y + 40}
                    r="5"
                    className="fill-cyan-400 stroke-neutral-950 dark:stroke-white group-hover:r-7 transition-all"
                  />
                </g>
              ))}
            </svg>
          </div>

          {/* X Axis Labels */}
          <div className="flex justify-between px-3 text-[11px] font-mono font-medium text-neutral-400 mt-2">
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
            <span>Sun</span>
          </div>
        </div>

        {/* Emotion Distribution (Right / Col-Span-4) */}
        <div className={`lg:col-span-4 p-6 rounded-3xl border flex flex-col justify-between ${
          isDarkMode ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200'
        }`}>
          <div>
            <span className="text-xs text-indigo-400 font-bold uppercase tracking-wider">Mood Proportion</span>
            <h3 className="font-display text-lg font-bold mt-1">Emotional Distribution</h3>
            <p className="text-xs text-neutral-400 mt-2 leading-relaxed">
              Distribution metrics generated from daily user logins.
            </p>
          </div>

          {/* Vibe progress bars */}
          <div className="space-y-4 py-4">
            {emotionShare.map((em, index) => (
              <div key={index} className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold">{em.name}</span>
                  <span className="font-mono text-neutral-400">{em.percentage}%</span>
                </div>
                <div className="h-2 w-full bg-neutral-800/20 dark:bg-neutral-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${em.color} transition-all duration-1000`} 
                    style={{ width: `${em.percentage}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Heatmap Section */}
      <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200'}`}>
        <div className="space-y-1 mb-6">
          <span className="text-xs text-indigo-400 font-bold uppercase tracking-wider">Chronobiological alignment</span>
          <h3 className="font-display text-lg font-bold">Hourly Cognitive Flow Heatmap</h3>
          <p className="text-xs text-neutral-400">
            Identify peak focus and somatic stamina intervals across standard weekly hours to map ideal sprint boundaries.
          </p>
        </div>

        {/* Dynamic Matrix Map */}
        <div className="overflow-x-auto scrollbar-none">
          <div className="min-w-[600px] space-y-3">
            {/* Hour Block Headers */}
            <div className="grid grid-cols-12 text-center text-[10px] font-mono font-bold text-neutral-400 uppercase tracking-widest">
              <span className="col-span-2 text-left">Day of Week</span>
              {timeBlocks.map((tb, idx) => (
                <span key={idx} className="col-span-2">{tb}</span>
              ))}
            </div>

            {/* Matrix Rows */}
            {daysOfWeek.map((day, dIdx) => (
              <div key={dIdx} className="grid grid-cols-12 items-center text-center">
                <span className="col-span-2 text-left text-xs font-bold font-display text-neutral-400">{day}</span>
                {heatmapData[day].map((score, sIdx) => (
                  <div key={sIdx} className="col-span-2 px-1">
                    <div 
                      className={`h-10 rounded-xl flex items-center justify-center text-xs font-mono font-bold transition-transform hover:scale-105 cursor-pointer text-white/90 ${getHeatmapColor(score)}`}
                      title={`${day} @ ${timeBlocks[sIdx]}: Alignment level of ${score}%`}
                    >
                      {score}%
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
