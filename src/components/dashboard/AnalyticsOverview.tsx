import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { TrendingUp, Activity, BarChart3, HelpCircle } from 'lucide-react';
import { DailyLog } from '../../types';

interface AnalyticsOverviewProps {
  logs: DailyLog[];
  isDarkMode: boolean;
}

export default function AnalyticsOverview({
  logs,
  isDarkMode
}: AnalyticsOverviewProps) {
  const [activeMetric, setActiveMetric] = useState<'all' | 'focus' | 'productivity'>('all');

  // Custom premium glass tooltip for Recharts
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="p-4 rounded-2xl bg-neutral-950/90 border border-white/10 backdrop-blur-xl shadow-2xl space-y-2 text-xs font-mono">
          <p className="font-bold text-white text-[11px] mb-1 flex items-center gap-1 border-b border-white/5 pb-1">
            <span>📅</span> {label} Log
          </p>
          {payload.map((entry: any, index: number) => (
            <div key={index} className="flex justify-between items-center gap-8">
              <span className="text-neutral-400 capitalize">{entry.name}:</span>
              <span className="font-bold font-mono" style={{ color: entry.color }}>
                {entry.value}{entry.name.includes('Score') && entry.value <= 10 ? '/10' : '%'}
              </span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.25 }}
      className="p-6 rounded-3xl border border-white/5 bg-neutral-900/30 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] flex flex-col justify-between h-full relative overflow-hidden"
    >
      <div className="absolute bottom-0 right-0 w-48 h-48 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      <div>
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
              <BarChart3 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 font-mono">
                Analytics Overview
              </h3>
              <p className="text-[10px] text-neutral-500 font-mono uppercase mt-0.5">
                BIO-COGNITIVE SYNC HISTORY
              </p>
            </div>
          </div>

          {/* Toggle buttons for filtering metrics */}
          <div className="flex bg-neutral-950/40 p-1 rounded-xl border border-white/5 text-[10px] font-mono font-bold">
            <button
              onClick={() => setActiveMetric('all')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeMetric === 'all' ? 'bg-indigo-600 text-white' : 'text-neutral-400 hover:text-white'
              }`}
            >
              ALL
            </button>
            <button
              onClick={() => setActiveMetric('focus')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeMetric === 'focus' ? 'bg-indigo-600 text-white' : 'text-neutral-400 hover:text-white'
              }`}
            >
              FOCUS
            </button>
            <button
              onClick={() => setActiveMetric('productivity')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                activeMetric === 'productivity' ? 'bg-indigo-600 text-white' : 'text-neutral-400 hover:text-white'
              }`}
            >
              OUTPUT
            </button>
          </div>
        </div>

        {/* High fidelity chart */}
        <div className="h-[280px] w-full text-xs mt-2 relative z-10">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={logs} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
              <defs>
                <linearGradient id="colorFocus" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorProductivity" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorPhysical" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255, 255, 255, 0.03)" />
              
              <XAxis 
                dataKey="date" 
                stroke="#6b7280" 
                fontSize={10}
                tickLine={false}
                axisLine={false}
                dy={10}
              />
              
              <YAxis 
                stroke="#6b7280" 
                fontSize={10}
                tickLine={false}
                axisLine={false}
                domain={[0, 100]}
                dx={-10}
              />

              <Tooltip content={<CustomTooltip />} />
              
              {activeMetric === 'all' && (
                <Legend 
                  verticalAlign="top" 
                  height={36} 
                  iconType="circle"
                  iconSize={6}
                  wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace', color: '#9ca3af' }}
                />
              )}

              {(activeMetric === 'all' || activeMetric === 'focus') && (
                <Area 
                  type="monotone" 
                  name="Focus Score"
                  dataKey="focusScore" 
                  stroke="#6366f1" 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#colorFocus)" 
                />
              )}

              {(activeMetric === 'all' || activeMetric === 'productivity') && (
                <Area 
                  type="monotone" 
                  name="Productivity Rate"
                  dataKey="productivityScore" 
                  stroke="#10b981" 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#colorProductivity)" 
                />
              )}

              {activeMetric === 'all' && (
                <Area 
                  type="monotone" 
                  name="Somatic Readiness"
                  dataKey={(d) => d.physicalScore * 10} 
                  stroke="#06b6d4" 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#colorPhysical)" 
                />
              )}
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Info footer banner */}
      <div className="mt-4 pt-4 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 relative z-10 text-[11px] text-neutral-500">
        <span className="flex items-center gap-1">
          <Activity className="w-3.5 h-3.5 text-cyan-400" /> Focus-Stamina sync ratio remains above 80% baseline.
        </span>
        <span className="font-mono text-[9px] uppercase tracking-wider bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded">
          Optimal Convergence Met
        </span>
      </div>
    </motion.div>
  );
}
