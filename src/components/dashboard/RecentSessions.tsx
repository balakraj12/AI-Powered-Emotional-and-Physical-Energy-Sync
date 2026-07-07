import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Timer, Star, MessageSquare, Trash2, ArrowRight, HeartPulse } from 'lucide-react';
import { SyncSession, EmotionalState } from '../../types';

interface RecentSessionsProps {
  sessions: SyncSession[];
  deleteSession?: (id: string) => Promise<void>;
  isDarkMode: boolean;
}

const GET_EMOTION_GLYPH = (state: EmotionalState) => {
  switch (state) {
    case 'Calm': return '🌿';
    case 'Focused': return '🧠';
    case 'Stressed': return '⚡';
    case 'Energetic': return '🚀';
    case 'Tired': return '🧘';
    default: return '🧠';
  }
};

export default function RecentSessions({
  sessions,
  deleteSession,
  isDarkMode
}: RecentSessionsProps) {
  
  const formatDuration = (seconds: number) => {
    const mins = Math.round(seconds / 60);
    return `${mins} min${mins !== 1 ? 's' : ''}`;
  };

  const formatDate = (isoStr: string) => {
    try {
      const date = new Date(isoStr);
      return date.toLocaleDateString(undefined, { 
        month: 'short', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit' 
      });
    } catch (e) {
      return 'Recent block';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.35 }}
      className="p-6 rounded-3xl border border-white/5 bg-neutral-900/30 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] flex flex-col justify-between h-full relative overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-32 h-32 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400">
              <Timer className="w-4 h-4" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 font-mono">
              Recent Sessions
            </h3>
          </div>
          <span className="text-[10px] font-mono font-bold text-neutral-500 uppercase tracking-widest bg-white/5 px-2 py-0.5 rounded border border-white/5">
            SOMA ARCHIVE
          </span>
        </div>

        <p className="text-xs text-neutral-400 leading-relaxed">
          Historical chronicle of synchronized focus sprints, reflecting emotional shift velocity and stamina progression rates.
        </p>

        {/* Sessions timeline */}
        <div className="space-y-4 pt-2 max-h-[380px] overflow-y-auto pr-1">
          <AnimatePresence initial={false}>
            {sessions.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-10 border border-dashed border-white/5 rounded-2xl bg-neutral-950/20"
              >
                <p className="text-xs text-neutral-500">No recent focus sessions archived.</p>
                <p className="text-[10px] text-neutral-600 mt-1 font-mono">Complete a Deep Work Timer block to sync.</p>
              </motion.div>
            ) : (
              sessions.map((session) => (
                <motion.div
                  key={session.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  whileHover={{ backgroundColor: 'rgba(255, 255, 255, 0.02)' }}
                  className="p-4 rounded-2xl bg-neutral-950/40 border border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 transition-all relative group"
                >
                  <div className="space-y-3 flex-1 w-full">
                    <div className="flex items-center justify-between w-full">
                      {/* Left: Duration and Date */}
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-white font-mono bg-white/5 px-2.5 py-1 rounded-lg border border-white/5">
                          ⏱️ {formatDuration(session.duration)}
                        </span>
                        <span className="text-[10px] text-neutral-500 font-mono">
                          {formatDate(session.createdAt)}
                        </span>
                      </div>

                      {/* Right Rating Stars */}
                      <div className="flex gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star 
                            key={i} 
                            className={`w-3 h-3 ${i < session.rating ? 'text-amber-400 fill-amber-400/20' : 'text-neutral-700'}`} 
                          />
                        ))}
                      </div>
                    </div>

                    {/* Somatic Transition indicators */}
                    <div className="flex flex-wrap items-center gap-3 text-[11px] bg-neutral-950/50 p-2.5 rounded-xl border border-white/5 font-mono w-full">
                      <div className="flex items-center gap-1.5">
                        <span className="text-neutral-500">Mind:</span>
                        <span className="text-white bg-white/5 px-1.5 py-0.5 rounded border border-white/5">
                          {GET_EMOTION_GLYPH(session.emotionBefore)} {session.emotionBefore}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-neutral-500" />
                        <span className="text-white bg-white/5 px-1.5 py-0.5 rounded border border-white/5">
                          {GET_EMOTION_GLYPH(session.emotionAfter)} {session.emotionAfter}
                        </span>
                      </div>

                      <div className="h-3 w-[1px] bg-white/5 hidden md:block" />

                      <div className="flex items-center gap-1.5">
                        <span className="text-neutral-500">Soma:</span>
                        <span className="text-cyan-400 font-bold">{session.physicalBefore}/10</span>
                        <ArrowRight className="w-3.5 h-3.5 text-neutral-500" />
                        <span className="text-cyan-400 font-bold">{session.physicalAfter}/10</span>
                      </div>
                    </div>

                    {/* Notes logged */}
                    {session.notes && (
                      <div className="flex gap-2 items-start text-[11px] leading-relaxed text-neutral-400 font-sans pl-1 border-l-2 border-indigo-500/30">
                        <MessageSquare className="w-3.5 h-3.5 text-neutral-600 mt-0.5 shrink-0" />
                        <p>{session.notes}</p>
                      </div>
                    )}
                  </div>

                  {/* Interactive Delete Action */}
                  {deleteSession && (
                    <button
                      id={`delete-session-${session.id}`}
                      onClick={() => deleteSession(session.id)}
                      className="p-2 rounded-xl bg-neutral-900 border border-white/5 text-neutral-500 hover:text-rose-500 hover:border-rose-500/30 transition-all opacity-0 group-hover:opacity-100 cursor-pointer shrink-0 sm:self-center self-end"
                      title="Purge session log"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
