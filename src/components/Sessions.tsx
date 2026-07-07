import React from 'react';
import { motion } from 'motion/react';
import { History, CalendarDays, Timer, Brain, Activity, Trash2 } from 'lucide-react';
import { SyncSession } from '../types';

interface SessionsProps {
  sessions: SyncSession[];
  setSessions: React.Dispatch<React.SetStateAction<SyncSession[]>>;
  isDarkMode: boolean;
}

export default function Sessions({ sessions, setSessions, isDarkMode }: SessionsProps) {
  
  const handleDeleteSession = (id: string) => {
    setSessions(prev => prev.filter(s => s.id !== id));
  };

  const formatDuration = (seconds: number) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}m ${sec}s`;
  };

  const formatDate = (isoStr: string) => {
    const d = new Date(isoStr);
    return d.toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="space-y-6 pb-10">
      <div className="flex items-center gap-2">
        <History className="w-5 h-5 text-indigo-500" />
        <h3 className="font-display font-bold text-lg">Focus Chronology</h3>
      </div>
      <p className="text-xs text-neutral-400">
        Review your historically logged focus sessions containing pre- and post-somatic state metrics to track optimization efficiency.
      </p>

      {sessions.length === 0 ? (
        <div className={`p-16 text-center rounded-3xl border border-dashed ${isDarkMode ? 'border-neutral-800 text-neutral-500' : 'border-neutral-300 text-neutral-400'}`}>
          <History className="w-8 h-8 mx-auto mb-3 opacity-60" />
          <p className="text-sm font-semibold">No active focus logs recorded yet.</p>
          <p className="text-xs mt-1 text-neutral-500">Log a deep focus block session using the dashboard timer widget.</p>
        </div>
      ) : (
        <div className={`rounded-3xl border overflow-hidden ${isDarkMode ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200'}`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-neutral-800/10 dark:border-neutral-900 text-[10px] font-bold uppercase tracking-widest text-neutral-400 font-mono">
                  <th className="p-4 px-6">Timestamp</th>
                  <th className="p-4">Duration</th>
                  <th className="p-4">Pre-State</th>
                  <th className="p-4">Post-State</th>
                  <th className="p-4">Focus Summary / Notes</th>
                  <th className="p-4 text-right pr-6">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/10 dark:divide-neutral-900">
                {sessions.map((session) => (
                  <tr key={session.id} className="text-xs hover:bg-neutral-900/5 dark:hover:bg-neutral-900/30 transition-colors">
                    <td className="p-4 px-6 font-semibold font-mono text-neutral-400">
                      {formatDate(session.createdAt)}
                    </td>
                    <td className="p-4 font-bold text-indigo-500 flex items-center gap-1.5 mt-1">
                      <Timer className="w-3.5 h-3.5" />
                      {formatDuration(session.duration)}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1.5">
                        <Brain className="w-3.5 h-3.5 text-indigo-400" />
                        <span className="font-semibold">{session.emotionBefore}</span>
                        <span className="text-[10px] font-mono text-neutral-500">(S:{session.physicalBefore})</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-1.5 text-emerald-500">
                        <Activity className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="font-semibold">{session.emotionAfter}</span>
                        <span className="text-[10px] font-mono text-neutral-500">(S:{session.physicalAfter})</span>
                      </div>
                    </td>
                    <td className="p-4 text-neutral-400 max-w-xs truncate" title={session.notes}>
                      {session.notes}
                    </td>
                    <td className="p-4 text-right pr-6">
                      <button
                        id={`delete-session-${session.id}`}
                        onClick={() => handleDeleteSession(session.id)}
                        className="p-2 rounded-xl text-neutral-500 hover:text-rose-500 hover:bg-rose-500/5 transition-all cursor-pointer"
                        title="Delete record"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
