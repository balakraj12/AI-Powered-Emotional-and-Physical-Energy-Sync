import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { SomaticProvider, useSomatic } from './contexts/SomaticContext';
import { NotificationProvider } from './contexts/NotificationContext';
import NotificationToasts from './components/NotificationToasts';
import NotificationCenter from './components/NotificationCenter';

import LandingPage from './components/LandingPage';
import AuthPages from './components/AuthPages';
import Dashboard from './components/Dashboard';
import Analytics from './components/Analytics';
import TaskPlanner from './components/TaskPlanner';
import Sessions from './components/Sessions';
import Insights from './components/Insights';
import Profile from './components/Profile';
import Settings from './components/Settings';
import AppLayout from './components/AppLayout';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';
import ErrorBoundary from './components/ErrorBoundary';

// Wrapper to map state contexts into Dashboard view with exact same prop signatures
function DashboardView() {
  const { user, setUser } = useAuth();
  const { isDarkMode } = useTheme();
  const { 
    tasks, 
    setTasks, 
    sessions, 
    setSessions, 
    currentEmotion, 
    setCurrentEmotion, 
    currentPhysical, 
    setCurrentPhysical,
    searchQuery 
  } = useSomatic();

  // Apply search query filtering
  const filteredTasks = searchQuery 
    ? tasks.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : tasks;

  const filteredSessions = searchQuery
    ? sessions.filter(s => s.notes.toLowerCase().includes(searchQuery.toLowerCase()))
    : sessions;

  return (
    <Dashboard
      user={user!}
      setUser={setUser as any}
      tasks={filteredTasks}
      setTasks={setTasks}
      sessions={filteredSessions}
      setSessions={setSessions}
      currentEmotion={currentEmotion}
      setCurrentEmotion={setCurrentEmotion}
      currentPhysical={currentPhysical}
      setCurrentPhysical={setCurrentPhysical}
      isDarkMode={isDarkMode}
      onNavigate={() => {}} // Navigation is handled natively by React Router now
    />
  );
}

// Wrapper to map state contexts into Analytics view
function AnalyticsView() {
  const { isDarkMode } = useTheme();
  const { logs } = useSomatic();

  return <Analytics logs={logs} isDarkMode={isDarkMode} />;
}

// Wrapper to map state contexts into TaskPlanner view
function TaskPlannerView() {
  const { isDarkMode } = useTheme();
  const { 
    tasks, 
    setTasks, 
    currentEmotion, 
    currentPhysical,
    searchQuery
  } = useSomatic();

  const filteredTasks = searchQuery
    ? tasks.filter(t => t.title.toLowerCase().includes(searchQuery.toLowerCase()))
    : tasks;

  return (
    <TaskPlanner
      tasks={filteredTasks}
      setTasks={setTasks}
      isDarkMode={isDarkMode}
      currentEmotion={currentEmotion}
      currentPhysical={currentPhysical}
    />
  );
}

// Wrapper to map state contexts into Sessions view
function SessionsView() {
  const { isDarkMode } = useTheme();
  const { sessions, setSessions, searchQuery } = useSomatic();

  const filteredSessions = searchQuery
    ? sessions.filter(s => s.notes.toLowerCase().includes(searchQuery.toLowerCase()))
    : sessions;

  return (
    <Sessions
      sessions={filteredSessions}
      setSessions={setSessions}
      isDarkMode={isDarkMode}
    />
  );
}

// Wrapper to map state contexts into Insights view
function InsightsView() {
  const { isDarkMode } = useTheme();
  const { user, setUser } = useAuth();
  const { currentEmotion, currentPhysical } = useSomatic();

  return (
    <Insights
      currentEmotion={currentEmotion}
      currentPhysical={currentPhysical}
      user={user!}
      setUser={setUser as any}
      isDarkMode={isDarkMode}
    />
  );
}

// Wrapper to map state contexts into Profile view
function ProfileView() {
  const { isDarkMode } = useTheme();
  const { user, setUser } = useAuth();

  return (
    <Profile
      user={user!}
      setUser={setUser as any}
      isDarkMode={isDarkMode}
    />
  );
}

// Wrapper to map state contexts into Settings view
function SettingsView() {
  const { isDarkMode } = useTheme();

  return <Settings isDarkMode={isDarkMode} />;
}

// Wrapper to render NotificationCenter
function AlertsView() {
  return <NotificationCenter />;
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <SomaticProvider>
            <NotificationProvider>
              <NotificationToasts />
              <BrowserRouter>
                <Routes>
                  
                  {/* Public Access Layer */}
                  <Route element={<PublicRoute />}>
                    <Route path="/" element={<LandingPage />} />
                    <Route path="/login" element={<AuthPages initialView="login" />} />
                    <Route path="/register" element={<AuthPages initialView="register" />} />
                  </Route>

                  {/* Secure Workspace Layer */}
                  <Route element={<ProtectedRoute />}>
                    <Route element={<AppLayout />}>
                      <Route path="/dashboard" element={<DashboardView />} />
                      <Route path="/analytics" element={<AnalyticsView />} />
                      <Route path="/planner" element={<TaskPlannerView />} />
                      <Route path="/sessions" element={<SessionsView />} />
                      <Route path="/insights" element={<InsightsView />} />
                      <Route path="/alerts" element={<AlertsView />} />
                      <Route path="/profile" element={<ProfileView />} />
                      <Route path="/settings" element={<SettingsView />} />
                    </Route>
                  </Route>

                  {/* Secure Failback Redirect */}
                  <Route path="*" element={<Navigate to="/" replace />} />

                </Routes>
              </BrowserRouter>
            </NotificationProvider>
          </SomaticProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
