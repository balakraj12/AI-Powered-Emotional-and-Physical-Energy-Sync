import React, { useState, useEffect } from 'react';
import { 
  Search, 
  Bell, 
  Sun, 
  Moon, 
  ChevronDown, 
  Sparkles, 
  CheckCircle2, 
  Clock,
  Activity
} from 'lucide-react';
import { UserProfile } from '../types';

interface NavbarProps {
  user: UserProfile;
  isDarkMode: boolean;
  toggleTheme: () => void;
  activeTab: string;
  onSearch: (query: string) => void;
}

export default function Navbar({ user, isDarkMode, toggleTheme, activeTab, onSearch }: NavbarProps) {
  const [time, setTime] = useState<string>('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Live real-time clock
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  // Quick notification logs
  const notifications = [
    { id: 1, title: 'Energy peak aligned', desc: 'Somatic capacity meets optimal strategic focus.', time: '2m ago', read: false },
    { id: 2, title: 'Breathing Routine Recommended', desc: 'Your mental tension logged high stress.', time: '1h ago', read: true },
    { id: 3, title: 'Session synchronized', desc: 'Pomodoro focus synced with physical metrics.', time: '3h ago', read: true }
  ];

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    onSearch(e.target.value);
  };

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Productivity Sync Board';
      case 'analytics': return 'Performance & Cognitive Flow';
      case 'planner': return 'Somatic Task Planner';
      case 'sessions': return 'Focus Chronology';
      case 'insights': return 'Synapse Smart Insights';
      case 'profile': return 'User Profile';
      case 'settings': return 'System Controls';
      default: return 'Synapse Workspace';
    }
  };

  return (
    <header className={`h-16 fixed top-0 right-0 left-64 z-10 px-6 flex items-center justify-between border-b ${
      isDarkMode 
        ? 'bg-neutral-950/80 border-neutral-900 text-white' 
        : 'bg-white/80 border-neutral-200 text-neutral-900'
    } backdrop-blur-md transition-colors duration-300`}>
      
      {/* Dynamic Title */}
      <div className="flex items-center gap-3">
        <h2 className="font-display font-bold text-lg tracking-tight">{getPageTitle()}</h2>
        <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-semibold">
          <Sparkles className="w-3 h-3 animate-pulse" /> Cognitive Engine Online
        </div>
      </div>

      {/* Quick Actions Panel */}
      <div className="flex items-center gap-4">
        
        {/* Real-Time Live Clock */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-neutral-900/5 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-xs font-mono font-medium text-neutral-400">
          <Clock className="w-3.5 h-3.5 text-indigo-500" />
          <span>{time || 'Syncing...'}</span>
        </div>

        {/* Search */}
        <div className="relative max-w-xs hidden lg:block">
          <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-neutral-500" />
          <input
            id="nav-search-input"
            type="text"
            placeholder="Search sync states, tasks..."
            value={searchQuery}
            onChange={handleSearchChange}
            className={`w-60 pl-10 pr-4 py-2 rounded-xl text-xs font-medium border focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all ${
              isDarkMode 
                ? 'bg-neutral-900 border-neutral-800 text-white placeholder-neutral-500 focus:border-indigo-500' 
                : 'bg-neutral-50 border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:border-indigo-500'
            }`}
          />
        </div>

        {/* Theme Toggler */}
        <button
          id="nav-theme-toggle-btn"
          onClick={toggleTheme}
          className={`p-2.5 rounded-xl border transition-all cursor-pointer ${
            isDarkMode 
              ? 'bg-neutral-900 border-neutral-800 text-amber-400 hover:text-amber-300' 
              : 'bg-neutral-50 border-neutral-200 text-indigo-600 hover:bg-neutral-100'
          }`}
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notification Center Trigger */}
        <div className="relative">
          <button
            id="nav-notifications-btn"
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
            }}
            className={`p-2.5 rounded-xl border relative transition-all cursor-pointer ${
              isDarkMode 
                ? 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:text-white' 
                : 'bg-neutral-50 border-neutral-200 text-neutral-600 hover:bg-neutral-100'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-500 ring-2 ring-neutral-950" />
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className={`absolute right-0 mt-3 w-80 rounded-2xl border shadow-xl py-3 z-30 ${
              isDarkMode ? 'bg-neutral-950 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'
            }`}>
              <div className="flex items-center justify-between px-4 pb-2 border-b border-neutral-800/10 dark:border-neutral-900">
                <span className="font-bold text-sm">Notifications</span>
                <span className="text-[10px] bg-indigo-500/15 text-indigo-400 px-2 py-0.5 rounded-full font-bold">3 NEW</span>
              </div>
              <div className="max-h-64 overflow-y-auto mt-2">
                {notifications.map((notif) => (
                  <div key={notif.id} className="px-4 py-3 hover:bg-neutral-900/5 dark:hover:bg-neutral-900 cursor-pointer border-b border-neutral-800/5 last:border-0">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold flex items-center gap-1.5">
                        {!notif.read && <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 inline-block" />}
                        {notif.title}
                      </span>
                      <span className="text-[10px] text-neutral-500 font-mono">{notif.time}</span>
                    </div>
                    <p className="text-[11px] text-neutral-400 mt-1 leading-snug">{notif.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropper */}
        <div className="relative">
          <button
            id="nav-profile-menu-btn"
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2 cursor-pointer"
          >
            <img
              src={user.avatarUrl}
              alt={user.username}
              className="w-8 h-8 rounded-full border border-indigo-500/20 object-cover"
            />
            <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
          </button>

          {showProfileMenu && (
            <div className={`absolute right-0 mt-3 w-48 rounded-2xl border shadow-xl py-2 z-30 ${
              isDarkMode ? 'bg-neutral-950 border-neutral-800 text-white' : 'bg-white border-neutral-200 text-neutral-900'
            }`}>
              <div className="px-4 py-2 border-b border-neutral-800/10 dark:border-neutral-900 mb-1">
                <p className="text-xs font-bold truncate">{user.username}</p>
                <p className="text-[10px] text-neutral-400 truncate">{user.email}</p>
              </div>
              <button
                id="profile-menu-help"
                className="w-full text-left px-4 py-2 text-xs hover:bg-neutral-900/5 dark:hover:bg-neutral-900 font-semibold"
              >
                Help & Support
              </button>
              <button
                id="profile-menu-api"
                className="w-full text-left px-4 py-2 text-xs hover:bg-neutral-900/5 dark:hover:bg-neutral-900 font-semibold text-indigo-400"
              >
                Developer API
              </button>
            </div>
          )}
        </div>

      </div>

    </header>
  );
}
