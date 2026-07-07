import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { useSomatic } from '../contexts/SomaticContext';

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const { setSearchQuery } = useSomatic();
  const location = useLocation();
  const navigate = useNavigate();

  // Get current active tab name from path
  const activeTab = location.pathname.replace('/', '') || 'dashboard';

  const handleSetActiveTab = (tab: string) => {
    navigate(`/${tab}`);
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (err) {
      console.warn('Logout error, navigating to landing...', err);
    } finally {
      navigate('/');
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className={`min-h-screen font-sans ${isDarkMode ? 'bg-neutral-950 text-white' : 'bg-neutral-50 text-neutral-950'} transition-colors duration-300`}>
      
      {/* Sidebar Panel Navigation */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={handleSetActiveTab}
        user={user}
        onLogout={handleLogout}
        isDarkMode={isDarkMode}
      />

      {/* Main Panel Area */}
      <div className="pl-64 min-h-screen flex flex-col pt-16">
        
        {/* Top Floating Navbar */}
        <Navbar
          user={user}
          isDarkMode={isDarkMode}
          toggleTheme={toggleTheme}
          activeTab={activeTab}
          onSearch={setSearchQuery}
        />

        {/* Dynamic Route Content */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto overflow-y-auto">
          <Outlet />
        </main>

      </div>

    </div>
  );
}
