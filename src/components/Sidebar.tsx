import React from 'react';
import { 
  LayoutDashboard, 
  LineChart, 
  CalendarRange, 
  History, 
  Lightbulb, 
  UserCircle, 
  Settings2, 
  LogOut, 
  Zap,
  Sparkles,
  Bell
} from 'lucide-react';
import { UserProfile } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: UserProfile;
  onLogout: () => void;
  isDarkMode: boolean;
}

export default function Sidebar({ activeTab, setActiveTab, user, onLogout, isDarkMode }: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'analytics', label: 'Analytics', icon: <LineChart className="w-4 h-4" /> },
    { id: 'planner', label: 'Task Planner', icon: <CalendarRange className="w-4 h-4" /> },
    { id: 'sessions', label: 'Sessions', icon: <History className="w-4 h-4" /> },
    { id: 'insights', label: 'Smart Insights', icon: <Lightbulb className="w-4 h-4" /> },
    { id: 'alerts', label: 'Biometric Alerts', icon: <Bell className="w-4 h-4" /> },
    { id: 'profile', label: 'Profile', icon: <UserCircle className="w-4 h-4" /> },
    { id: 'settings', label: 'Settings', icon: <Settings2 className="w-4 h-4" /> },
  ];

  return (
    <aside className={`w-64 fixed inset-y-0 left-0 z-20 flex flex-col justify-between border-r ${
      isDarkMode 
        ? 'bg-neutral-950 border-neutral-900 text-white' 
        : 'bg-white border-neutral-200 text-neutral-900'
    } transition-colors duration-300`}>
      
      {/* Branding Header */}
      <div>
        <div className="h-16 flex items-center gap-2.5 px-6 border-b border-neutral-800/10 dark:border-neutral-900">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-md">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-cyan-400">
            Synapse Sync
          </span>
          <div className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
            PRO
          </div>
        </div>

        {/* Menu Items */}
        <nav className="p-4 space-y-1">
          {menuItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                id={`sidebar-tab-${item.id}`}
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/15'
                    : isDarkMode
                    ? 'text-neutral-400 hover:text-white hover:bg-neutral-900'
                    : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
                }`}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.id === 'insights' && (
                  <Sparkles className="w-3.5 h-3.5 ml-auto text-cyan-400 animate-pulse" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* User Footer Profile Summary */}
      <div className="p-4 border-t border-neutral-800/10 dark:border-neutral-900">
        <div className="flex items-center gap-3 p-2 rounded-xl mb-3">
          <img
            src={user.avatarUrl}
            alt={user.username}
            className="w-10 h-10 rounded-full object-cover border-2 border-indigo-500/20 shadow-sm"
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold truncate leading-none mb-1">{user.username}</p>
            <p className="text-[11px] text-neutral-400 truncate leading-none">{user.email}</p>
          </div>
        </div>

        {/* Logout Button */}
        <button
          id="sidebar-logout-btn"
          onClick={onLogout}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-rose-500 hover:bg-rose-500/5 transition-all cursor-pointer`}
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

    </aside>
  );
}
