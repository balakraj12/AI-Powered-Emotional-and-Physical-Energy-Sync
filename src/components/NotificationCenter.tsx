import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bell, 
  Check, 
  Trash2, 
  Sparkles, 
  ShieldCheck, 
  ShieldAlert, 
  Volume2, 
  VolumeX, 
  CheckSquare, 
  Play, 
  Clock, 
  Flame, 
  AlertTriangle, 
  Award, 
  Timer, 
  Compass, 
  Activity, 
  Zap, 
  Settings,
  MailOpen
} from 'lucide-react';
import { useNotifications } from '../hooks/useNotifications';
import { AppNotification } from '../types';

export default function NotificationCenter() {
  const {
    notifications,
    isLoading,
    browserPermission,
    settings,
    requestBrowserPermission,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    updateSettings,
    triggerBreakReminder,
    triggerLowFocusAlert,
    triggerAchievementAlert,
    triggerSessionCompleteAlert,
  } = useNotifications();

  const [activeFilter, setActiveFilter] = useState<'all' | 'unread' | 'productivity' | 'wellness' | 'exercise' | 'warning'>('all');
  const [testScore, setTestScore] = useState<number>(45);

  // Filter logic
  const filteredNotifications = notifications.filter((n) => {
    if (activeFilter === 'unread') return !n.read;
    if (activeFilter === 'all') return true;
    return n.category === activeFilter;
  });

  // Helpers
  const getIcon = (category: string) => {
    switch (category) {
      case 'productivity':
        return <Zap className="w-4 h-4 text-indigo-400" />;
      case 'wellness':
        return <Compass className="w-4 h-4 text-cyan-400" />;
      case 'exercise':
        return <Activity className="w-4 h-4 text-emerald-400" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-rose-400" />;
      default:
        return <Bell className="w-4 h-4 text-indigo-400" />;
    }
  };

  const getColors = (category: string) => {
    switch (category) {
      case 'productivity':
        return 'border-indigo-500/10 bg-indigo-500/5 text-indigo-300';
      case 'wellness':
        return 'border-cyan-500/10 bg-cyan-500/5 text-cyan-300';
      case 'exercise':
        return 'border-emerald-500/10 bg-emerald-500/5 text-emerald-300';
      case 'warning':
        return 'border-rose-500/10 bg-rose-500/5 text-rose-300';
      default:
        return 'border-white/5 bg-white/5 text-neutral-300';
    }
  };

  const formatDate = (isoStr: string) => {
    try {
      const d = new Date(isoStr);
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (_) {
      return '';
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Upper header section */}
      <div className="flex items-center gap-2">
        <Bell className="w-5 h-5 text-indigo-500 animate-pulse" />
        <h3 className="font-display font-bold text-lg">System Alerts & Diagnostics</h3>
      </div>
      <p className="text-xs text-neutral-400">
        Monitor background biometric and cognitive calculations. Grant browser alerts permission and interact with simulators below.
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: Sub-settings & Permission Status */}
        <div className="lg:col-span-1 space-y-6">
          <div className="p-5 rounded-2xl border border-white/5 bg-neutral-900/30 backdrop-blur-md flex flex-col justify-between">
            <h4 className="text-xs font-mono font-bold uppercase text-neutral-400 tracking-wider mb-4 flex items-center gap-1.5">
              <Settings className="w-3.5 h-3.5 text-indigo-400" />
              Alert Controls & Permissions
            </h4>

            {/* Permission check */}
            <div className="mb-4 p-3 rounded-xl border border-white/5 bg-neutral-950/40 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {browserPermission === 'granted' ? (
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                ) : (
                  <ShieldAlert className="w-4 h-4 text-amber-400" />
                )}
                <div>
                  <p className="text-[10px] font-mono font-bold uppercase text-white leading-tight">
                    Browser Alert State
                  </p>
                  <p className="text-[9px] text-neutral-500 capitalize leading-relaxed mt-0.5">
                    Permission: {browserPermission}
                  </p>
                </div>
              </div>

              {browserPermission !== 'granted' && (
                <button
                  id="btn-request-browser-alert-perm"
                  onClick={requestBrowserPermission}
                  className="px-2.5 py-1 text-[9px] font-mono font-extrabold uppercase tracking-wider bg-indigo-600 hover:bg-indigo-700 text-white rounded-md transition-all cursor-pointer"
                >
                  Request
                </button>
              )}
            </div>

            {/* Form control toggles */}
            <div className="space-y-2 text-[10px] font-mono">
              <label className="flex items-center justify-between p-2 rounded-lg bg-neutral-950/20 hover:bg-neutral-950/30 transition-all cursor-pointer">
                <span className="text-neutral-400">Enable Desktop Popups</span>
                <input
                  id="toggle-browser-enabled"
                  type="checkbox"
                  checked={settings.browserEnabled}
                  onChange={(e) => updateSettings({ browserEnabled: e.target.checked })}
                  className="w-3.5 h-3.5 text-indigo-600 rounded bg-neutral-900 border-white/10 focus:ring-0 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-2 rounded-lg bg-neutral-950/20 hover:bg-neutral-950/30 transition-all cursor-pointer">
                <span className="text-neutral-400">Break Reminders Alert</span>
                <input
                  id="toggle-break-enabled"
                  type="checkbox"
                  checked={settings.breakReminderEnabled}
                  onChange={(e) => updateSettings({ breakReminderEnabled: e.target.checked })}
                  className="w-3.5 h-3.5 text-indigo-600 rounded bg-neutral-900 border-white/10 focus:ring-0 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-2 rounded-lg bg-neutral-950/20 hover:bg-neutral-950/30 transition-all cursor-pointer">
                <span className="text-neutral-400">Low Focus Warnings</span>
                <input
                  id="toggle-focus-enabled"
                  type="checkbox"
                  checked={settings.lowFocusEnabled}
                  onChange={(e) => updateSettings({ lowFocusEnabled: e.target.checked })}
                  className="w-3.5 h-3.5 text-indigo-600 rounded bg-neutral-900 border-white/10 focus:ring-0 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-2 rounded-lg bg-neutral-950/20 hover:bg-neutral-950/30 transition-all cursor-pointer">
                <span className="text-neutral-400">Achievement Milestone Alerts</span>
                <input
                  id="toggle-achievement-enabled"
                  type="checkbox"
                  checked={settings.achievementEnabled}
                  onChange={(e) => updateSettings({ achievementEnabled: e.target.checked })}
                  className="w-3.5 h-3.5 text-indigo-600 rounded bg-neutral-900 border-white/10 focus:ring-0 cursor-pointer"
                />
              </label>

              <label className="flex items-center justify-between p-2 rounded-lg bg-neutral-950/20 hover:bg-neutral-950/30 transition-all cursor-pointer">
                <span className="text-neutral-400">Session Completed Banners</span>
                <input
                  id="toggle-session-enabled"
                  type="checkbox"
                  checked={settings.sessionCompleteEnabled}
                  onChange={(e) => updateSettings({ sessionCompleteEnabled: e.target.checked })}
                  className="w-3.5 h-3.5 text-indigo-600 rounded bg-neutral-900 border-white/10 focus:ring-0 cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Interactive Simulation Panel */}
          <div className="p-5 rounded-2xl border border-white/5 bg-neutral-900/30 backdrop-blur-md">
            <h4 className="text-xs font-mono font-bold uppercase text-neutral-400 tracking-wider mb-3 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" />
              Biometric Simulation Studio
            </h4>
            <p className="text-[10px] text-neutral-500 mb-4 leading-relaxed">
              Test cognitive threshold alerts. Press triggers below to fire events instantly.
            </p>

            <div className="space-y-3">
              {/* Trigger Break Reminder */}
              <button
                id="sim-trigger-break"
                onClick={triggerBreakReminder}
                className="w-full py-2.5 px-3 rounded-xl border border-cyan-500/10 bg-cyan-500/5 hover:bg-cyan-500/10 hover:border-cyan-500/20 text-cyan-300 font-mono text-[10px] font-bold tracking-wider uppercase text-left flex items-center justify-between transition-all cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5" />
                  Simulate Work Burnout Break
                </span>
                <Play className="w-3 h-3 fill-current" />
              </button>

              {/* Trigger Low Focus Alert */}
              <div className="p-3 rounded-xl border border-rose-500/10 bg-rose-500/5 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-rose-300 font-mono text-[10px] font-bold uppercase flex items-center gap-2">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Simulate Focus Drop Alert
                  </span>
                  <button
                    id="sim-trigger-focus"
                    onClick={() => triggerLowFocusAlert(testScore)}
                    className="p-1 rounded bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 transition-all cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[9px] font-mono text-neutral-400 w-12">Score: {testScore}%</span>
                  <input
                    id="slider-test-score"
                    type="range"
                    min="10"
                    max="60"
                    value={testScore}
                    onChange={(e) => setTestScore(parseInt(e.target.value))}
                    className="flex-1 accent-indigo-500 h-1 rounded-lg bg-neutral-800 cursor-pointer"
                  />
                </div>
              </div>

              {/* Trigger Achievement Alert */}
              <button
                id="sim-trigger-achievement"
                onClick={() => {
                  const milestones = ['Somatic Coherence Master', '1,000 Focus Minutes Completed', '7-Day High Energy Streak'];
                  const picked = milestones[Math.floor(Math.random() * milestones.length)];
                  triggerAchievementAlert(picked);
                }}
                className="w-full py-2.5 px-3 rounded-xl border border-indigo-500/10 bg-indigo-500/5 hover:bg-indigo-500/10 hover:border-indigo-500/20 text-indigo-300 font-mono text-[10px] font-bold tracking-wider uppercase text-left flex items-center justify-between transition-all cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Award className="w-3.5 h-3.5" />
                  Simulate Goal Achievement
                </span>
                <Play className="w-3 h-3 fill-current" />
              </button>

              {/* Trigger Session Complete */}
              <button
                id="sim-trigger-session"
                onClick={() => triggerSessionCompleteAlert(25)}
                className="w-full py-2.5 px-3 rounded-xl border border-emerald-500/10 bg-emerald-500/5 hover:bg-emerald-500/10 hover:border-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold tracking-wider uppercase text-left flex items-center justify-between transition-all cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Timer className="w-3.5 h-3.5" />
                  Simulate Session Completion
                </span>
                <Play className="w-3 h-3 fill-current" />
              </button>
            </div>
          </div>
        </div>

        {/* Right column: Active Notifications Feed / Historical Log */}
        <div className="lg:col-span-2">
          <div className="p-6 rounded-2xl border border-white/5 bg-neutral-900/30 backdrop-blur-md min-h-[480px] flex flex-col justify-between">
            <div>
              {/* Header inside container */}
              <div className="flex items-center justify-between gap-4 flex-wrap border-b border-white/5 pb-4 mb-4">
                <div className="flex bg-neutral-950/60 p-1 rounded-xl border border-white/5 text-[9px] font-mono font-bold flex-wrap gap-1">
                  {[
                    { id: 'all', label: 'ALL ALERTS' },
                    { id: 'unread', label: 'UNREAD' },
                    { id: 'productivity', label: 'PRODUCTIVITY' },
                    { id: 'wellness', label: 'WELLNESS' },
                    { id: 'exercise', label: 'EXERCISE' },
                    { id: 'warning', label: 'WARNING' },
                  ].map((filter) => (
                    <button
                      key={filter.id}
                      id={`alerts-filter-${filter.id}`}
                      onClick={() => setActiveFilter(filter.id as any)}
                      className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                        activeFilter === filter.id
                          ? 'bg-indigo-600 text-white'
                          : 'text-neutral-500 hover:text-neutral-300'
                      }`}
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>

                {notifications.some((n) => !n.read) && (
                  <button
                    id="btn-mark-all-notifications-read"
                    onClick={markAllAsRead}
                    className="text-[10px] font-mono font-bold text-neutral-400 hover:text-white transition-all flex items-center gap-1.5 cursor-pointer bg-white/5 border border-white/5 px-3 py-1.5 rounded-lg"
                  >
                    <MailOpen className="w-3.5 h-3.5 text-indigo-400" />
                    Mark all read
                  </button>
                )}
              </div>

              {/* List */}
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-white/5">
                <AnimatePresence initial={false}>
                  {isLoading ? (
                    <div className="py-20 text-center text-xs font-mono text-neutral-500 animate-pulse">
                      Retrieving cloud-persistent logs...
                    </div>
                  ) : filteredNotifications.length === 0 ? (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="py-20 text-center rounded-xl border border-dashed border-white/5 p-8"
                    >
                      <Bell className="w-8 h-8 text-neutral-600 mx-auto mb-3" />
                      <h5 className="text-xs font-bold text-neutral-400">No active alerts recorded.</h5>
                      <p className="text-[10px] text-neutral-500 mt-1">
                        Use the simulators on the left to fire mock bio-events.
                      </p>
                    </motion.div>
                  ) : (
                    filteredNotifications.map((notif) => (
                      <motion.div
                        key={notif.id}
                        id={`notif-item-${notif.id}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -50, transition: { duration: 0.15 } }}
                        className={`p-3.5 rounded-xl border flex gap-3 items-start justify-between relative group transition-all ${
                          notif.read ? 'bg-neutral-950/20 border-white/5 opacity-60' : 'bg-neutral-950/45 border-white/10 hover:border-indigo-500/30'
                        }`}
                      >
                        {/* Circle dot warning */}
                        {!notif.read && (
                          <div className="absolute top-4 left-2 w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                        )}

                        <div className="flex gap-3 pl-1">
                          <div className={`p-2 rounded-lg border flex-shrink-0 mt-0.5 ${getColors(notif.category)}`}>
                            {getIcon(notif.category)}
                          </div>

                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-[10px] font-bold text-white tracking-tight">
                                {notif.title}
                              </span>
                              <span className="text-[8px] font-mono font-bold text-neutral-500 uppercase">
                                {formatDate(notif.createdAt)}
                              </span>
                            </div>
                            <p className="text-[11px] text-neutral-400 leading-relaxed max-w-md">
                              {notif.description}
                            </p>
                            {notif.actionableStep && (
                              <div className="mt-2 text-[10px] font-mono text-indigo-400 bg-indigo-500/10 border border-indigo-500/15 py-1 px-2.5 rounded-md flex items-center gap-1.5 w-fit">
                                <CheckSquare className="w-3.5 h-3.5 text-indigo-400" />
                                <span>Task: {notif.actionableStep}</span>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Interactive items */}
                        <div className="flex items-center gap-1">
                          {!notif.read && (
                            <button
                              id={`notif-mark-read-${notif.id}`}
                              onClick={() => markAsRead(notif.id)}
                              className="p-1.5 rounded-lg text-neutral-500 hover:text-emerald-400 hover:bg-emerald-500/5 transition-all cursor-pointer"
                              title="Mark as read"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            id={`notif-delete-${notif.id}`}
                            onClick={() => deleteNotification(notif.id)}
                            className="p-1.5 rounded-lg text-neutral-500 hover:text-rose-500 hover:bg-rose-500/5 transition-all cursor-pointer"
                            title="Purge record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Total items overview */}
            <div className="border-t border-white/5 pt-4 mt-4 flex items-center justify-between text-[11px] text-neutral-500">
              <span className="font-mono">
                Coherence Diagnostic Log: {notifications.length} Alerts Record(s) in local storage & cloud database.
              </span>
              <span className="text-cyan-400 font-mono text-[10px] font-bold bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded uppercase">
                Diagnostic Sync Enabled
              </span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
