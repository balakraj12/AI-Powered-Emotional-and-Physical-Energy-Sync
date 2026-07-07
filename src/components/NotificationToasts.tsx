import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Sparkles, 
  Zap, 
  Activity, 
  Compass, 
  AlertTriangle, 
  CheckCircle2, 
  Info 
} from 'lucide-react';
import { useNotifications } from '../hooks/useNotifications';
import { Toast } from '../contexts/NotificationContext';

export default function NotificationToasts() {
  const { toasts, removeToast } = useNotifications();

  // Helper to determine icon based on category
  const getIcon = (category: Toast['category']) => {
    switch (category) {
      case 'productivity':
        return <Zap className="w-5 h-5 text-indigo-400" />;
      case 'wellness':
        return <Compass className="w-5 h-5 text-cyan-400" />;
      case 'exercise':
        return <Activity className="w-5 h-5 text-emerald-400" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-rose-400" />;
      default:
        return <Info className="w-5 h-5 text-indigo-400" />;
    }
  };

  // Helper to get boundary color
  const getColors = (category: Toast['category']) => {
    switch (category) {
      case 'productivity':
        return {
          border: 'border-indigo-500/20',
          bg: 'bg-indigo-950/40 backdrop-blur-md',
          shadow: 'shadow-indigo-500/10',
          badge: 'bg-indigo-500/15 text-indigo-300'
        };
      case 'wellness':
        return {
          border: 'border-cyan-500/20',
          bg: 'bg-cyan-950/40 backdrop-blur-md',
          shadow: 'shadow-cyan-500/10',
          badge: 'bg-cyan-500/15 text-cyan-300'
        };
      case 'exercise':
        return {
          border: 'border-emerald-500/20',
          bg: 'bg-emerald-950/40 backdrop-blur-md',
          shadow: 'shadow-emerald-500/10',
          badge: 'bg-emerald-500/15 text-emerald-300'
        };
      case 'warning':
        return {
          border: 'border-rose-500/20',
          bg: 'bg-rose-950/40 backdrop-blur-md',
          shadow: 'shadow-rose-500/10',
          badge: 'bg-rose-500/15 text-rose-300'
        };
      default:
        return {
          border: 'border-white/5',
          bg: 'bg-neutral-900/40 backdrop-blur-md',
          shadow: 'shadow-black/50',
          badge: 'bg-white/10 text-neutral-300'
        };
    }
  };

  return (
    <div className="fixed top-6 right-6 z-50 flex flex-col gap-3 w-full max-w-sm pointer-events-none">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => {
          const colors = getColors(toast.category);
          return (
            <motion.div
              key={toast.id}
              id={`toast-elem-${toast.id}`}
              layout
              initial={{ opacity: 0, x: 50, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 80, scale: 0.9, transition: { duration: 0.2 } }}
              transition={{ type: 'spring', stiffness: 350, damping: 25 }}
              className={`pointer-events-auto p-4 rounded-2xl border ${colors.border} ${colors.bg} shadow-lg ${colors.shadow} flex gap-3 relative overflow-hidden group`}
            >
              {/* Highlight background light flare */}
              <div className="absolute top-0 left-0 w-2 h-full bg-gradient-to-b from-indigo-500 to-cyan-500 opacity-60" />

              <div className="flex-shrink-0 mt-0.5">
                {getIcon(toast.category)}
              </div>

              <div className="flex-1 min-w-0 pr-4">
                <div className="flex items-center gap-1.5 mb-1">
                  <span className={`text-[9px] font-mono font-bold uppercase px-2 py-0.5 rounded-full ${colors.badge}`}>
                    {toast.category}
                  </span>
                  {toast.type === 'success' && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  )}
                </div>
                <h5 className="text-xs font-bold text-white tracking-tight leading-tight">
                  {toast.title}
                </h5>
                <p className="text-[11px] text-neutral-400 mt-0.5 leading-relaxed">
                  {toast.description}
                </p>
              </div>

              {/* Close Button */}
              <button
                id={`toast-close-${toast.id}`}
                onClick={() => removeToast(toast.id)}
                className="absolute top-3 right-3 p-1 rounded-lg text-neutral-500 hover:text-white hover:bg-white/5 transition-all cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
