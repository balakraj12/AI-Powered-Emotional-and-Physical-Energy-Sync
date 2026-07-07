import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Zap, Mail, Lock, User, ArrowRight, ShieldCheck, RefreshCw, KeyRound, ServerCrash, Database } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

interface AuthPagesProps {
  initialView?: 'login' | 'register';
  onAuthSuccess?: (user: any) => void;
  onBackToLanding?: () => void;
  isDarkMode?: boolean;
}

export default function AuthPages({ initialView = 'login', onAuthSuccess, onBackToLanding, isDarkMode: propIsDarkMode }: AuthPagesProps) {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const { isDarkMode: contextIsDarkMode } = useTheme();
  const isDarkMode = propIsDarkMode !== undefined ? propIsDarkMode : contextIsDarkMode;

  const [view, setView] = useState<'login' | 'register' | 'forgot' | 'reset'>(initialView);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [username, setUsername] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [simulatedToken, setSimulatedToken] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    setSuccessMsg('');

    try {
      if (view === 'login') {
        if (!email || !password) {
          setError('Please fill in all fields.');
          setIsSubmitting(false);
          return;
        }

        const user = await login(email, password);
        setSuccessMsg('Authenticated! Entering secure workspace...');
        setTimeout(() => {
          if (onAuthSuccess) onAuthSuccess(user);
          navigate('/dashboard');
        }, 800);

      } else if (view === 'register') {
        if (!email || !password || !username) {
          setError('Please fill in all fields.');
          setIsSubmitting(false);
          return;
        }

        const user = await register(username, email, password);
        setSuccessMsg('Profile created successfully! Synchronizing system...');
        setTimeout(() => {
          if (onAuthSuccess) onAuthSuccess(user);
          navigate('/dashboard');
        }, 800);

      } else if (view === 'forgot') {
        if (!email) {
          setError('Please enter your email.');
          setIsSubmitting(false);
          return;
        }

        const result = await api.forgotPassword(email);
        setSuccessMsg(result.message);
        
        // Save the simulated token returned by our dev-mode server
        if (result.resetToken) {
          setSimulatedToken(result.resetToken);
        }

      } else if (view === 'reset') {
        if (!password) {
          setError('Please enter your new password.');
          setIsSubmitting(false);
          return;
        }
        if (password !== confirmPassword) {
          setError('Passwords do not match.');
          setIsSubmitting(false);
          return;
        }
        if (!resetToken) {
          setError('Password reset token is required.');
          setIsSubmitting(false);
          return;
        }

        const result = await api.resetPassword(resetToken, password);
        setSuccessMsg(result.message + ' Redirecting to sign in...');
        setSimulatedToken('');
        setTimeout(() => {
          setView('login');
          setPassword('');
          setConfirmPassword('');
          setSuccessMsg('');
        }, 2000);
      }
    } catch (err: any) {
      setError(err?.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickLogin = async () => {
    setIsSubmitting(true);
    setError('');
    try {
      const user = await login('balakraj46@gmail.com', 'Password123!');
      setSuccessMsg('Quick Sign In successful!');
      setTimeout(() => {
        if (onAuthSuccess) onAuthSuccess(user);
        navigate('/dashboard');
      }, 600);
    } catch (err: any) {
      // If mock user has been changed or deleted, auto register it
      try {
        const user = await register('balakraj46', 'balakraj46@gmail.com', 'Password123!');
        setSuccessMsg('Seeded & Authenticated balakraj46@gmail.com');
        setTimeout(() => {
          if (onAuthSuccess) onAuthSuccess(user);
          navigate('/dashboard');
        }, 600);
      } catch (regErr: any) {
        setError('Failed to perform quick sign in: ' + (regErr?.message || err?.message));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const startPasswordResetSimulation = () => {
    setResetToken(simulatedToken);
    setView('reset');
    setError('');
    setSuccessMsg('');
  };

  const handleGoBack = () => {
    if (onBackToLanding) {
      onBackToLanding();
    } else {
      navigate('/');
    }
  };

  return (
    <div className={`min-h-screen font-sans flex items-center justify-center px-4 relative overflow-hidden ${isDarkMode ? 'bg-neutral-950 text-white' : 'bg-neutral-50 text-neutral-950'}`}>
      {/* Abstract background blur shapes */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/10 blur-[130px] rounded-full pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-[350px] h-[350px] bg-cyan-600/10 blur-[110px] rounded-full pointer-events-none" />

      {/* Back to landing */}
      <div className="absolute top-6 left-6">
        <button
          id="back-to-landing-btn"
          onClick={handleGoBack}
          className="flex items-center gap-2 text-xs font-semibold tracking-wider uppercase text-neutral-400 hover:text-indigo-500 transition-colors cursor-pointer"
        >
          &larr; Back to Landing
        </button>
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className={`p-8 md:p-10 rounded-3xl border shadow-2xl ${isDarkMode ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200'}`}>
          
          {/* Logo & Header */}
          <div className="flex flex-col items-center text-center mb-8">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-600/20 mb-4">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <h2 className="font-display text-2xl font-bold tracking-tight mb-2">
              {view === 'login' && 'Welcome back to Synapse'}
              {view === 'register' && 'Begin your Sync Journey'}
              {view === 'forgot' && 'Reset secure credentials'}
              {view === 'reset' && 'Create a new password'}
            </h2>
            <p className="text-sm text-neutral-400">
              {view === 'login' && 'Synchronize physical and mental workflows'}
              {view === 'register' && 'Create your enterprise grade profile'}
              {view === 'forgot' && 'Verify your authenticated email address'}
              {view === 'reset' && 'Must contain letters, numbers & symbols'}
            </p>
          </div>

          {error && (
            <div className="p-3 mb-4 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-500 text-xs font-semibold flex items-start gap-2">
              <ServerCrash className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 mb-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-emerald-500 text-xs font-semibold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> {successMsg}
            </div>
          )}

          {/* simulated email sandbox box */}
          {simulatedToken && (
            <div className="p-4 mb-5 rounded-2xl border border-indigo-500/30 bg-indigo-500/5 text-indigo-400 text-xs flex flex-col gap-2">
              <div className="flex items-center gap-2 font-bold">
                <Database className="w-4 h-4 text-indigo-500" />
                <span>[DEV EMAIL SIMULATION SANDBOX]</span>
              </div>
              <p>An enterprise-grade reset password token was generated successfully on the backend.</p>
              <button
                id="reset-simulation-btn"
                onClick={startPasswordResetSimulation}
                className="mt-1 w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-colors cursor-pointer"
              >
                Proceed to Reset Password Page &rarr;
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {view === 'register' && (
              <div>
                <label className="block text-xs font-semibold uppercase text-neutral-400 tracking-wider mb-2">Username</label>
                <div className="relative">
                  <User className="absolute left-4 top-3.5 w-4 h-4 text-neutral-500" />
                  <input
                    id="register-username"
                    type="text"
                    required
                    placeholder="e.g. balakraj46"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className={`w-full pl-11 pr-4 py-3.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all ${
                      isDarkMode 
                        ? 'bg-neutral-950 border-neutral-800 text-white placeholder-neutral-600 focus:border-indigo-500' 
                        : 'bg-neutral-50 border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:border-indigo-500'
                    }`}
                  />
                </div>
              </div>
            )}

            {view === 'reset' && (
              <div>
                <label className="block text-xs font-semibold uppercase text-neutral-400 tracking-wider mb-2">Security Token</label>
                <div className="relative">
                  <KeyRound className="absolute left-4 top-3.5 w-4 h-4 text-neutral-500" />
                  <input
                    id="reset-token-input"
                    type="text"
                    required
                    placeholder="Paste secure token"
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                    className={`w-full pl-11 pr-4 py-3.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all ${
                      isDarkMode 
                        ? 'bg-neutral-950 border-neutral-800 text-white placeholder-neutral-600 focus:border-indigo-500' 
                        : 'bg-neutral-50 border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:border-indigo-500'
                    }`}
                  />
                </div>
              </div>
            )}

            {view !== 'reset' && (
              <div>
                <label className="block text-xs font-semibold uppercase text-neutral-400 tracking-wider mb-2">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-3.5 w-4 h-4 text-neutral-500" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    placeholder="e.g. balakraj46@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full pl-11 pr-4 py-3.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all ${
                      isDarkMode 
                        ? 'bg-neutral-950 border-neutral-800 text-white placeholder-neutral-600 focus:border-indigo-500' 
                        : 'bg-neutral-50 border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:border-indigo-500'
                    }`}
                  />
                </div>
              </div>
            )}

            {view !== 'forgot' && (
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-xs font-semibold uppercase text-neutral-400 tracking-wider">
                    {view === 'reset' ? 'New Password' : 'Password'}
                  </label>
                  {view === 'login' && (
                    <button
                      id="forgot-password-link"
                      type="button"
                      onClick={() => setView('forgot')}
                      className="text-xs font-semibold text-indigo-400 hover:text-indigo-500 transition-colors"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 w-4 h-4 text-neutral-500" />
                  <input
                    id="auth-password"
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`w-full pl-11 pr-4 py-3.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all ${
                      isDarkMode 
                        ? 'bg-neutral-950 border-neutral-800 text-white placeholder-neutral-600 focus:border-indigo-500' 
                        : 'bg-neutral-50 border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:border-indigo-500'
                    }`}
                  />
                </div>
              </div>
            )}

            {view === 'reset' && (
              <div>
                <label className="block text-xs font-semibold uppercase text-neutral-400 tracking-wider mb-2">Confirm New Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-3.5 w-4 h-4 text-neutral-500" />
                  <input
                    id="confirm-password-input"
                    type="password"
                    required
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={`w-full pl-11 pr-4 py-3.5 rounded-xl border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all ${
                      isDarkMode 
                        ? 'bg-neutral-950 border-neutral-800 text-white placeholder-neutral-600 focus:border-indigo-500' 
                        : 'bg-neutral-50 border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:border-indigo-500'
                    }`}
                  />
                </div>
              </div>
            )}

            <button
              id="auth-submit-btn"
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 mt-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-600/50 text-white font-semibold text-sm shadow-lg shadow-indigo-600/15 hover:shadow-indigo-600/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  {view === 'login' && 'Sign In to Dashboard'}
                  {view === 'register' && 'Create Account'}
                  {view === 'forgot' && 'Send Security Code'}
                  {view === 'reset' && 'Save New Password'}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Login Shortcut */}
          {view === 'login' && (
            <div className="mt-6 border-t border-neutral-800/10 dark:border-neutral-800/60 pt-6">
              <button
                id="quick-login-btn"
                onClick={handleQuickLogin}
                disabled={isSubmitting}
                className={`w-full py-3 px-4 rounded-xl border text-xs font-semibold transition-all cursor-pointer flex items-center justify-center gap-2 ${
                  isDarkMode 
                    ? 'bg-neutral-950 border-neutral-800 text-indigo-400 hover:bg-neutral-900 hover:border-neutral-700' 
                    : 'bg-neutral-50 border-neutral-200 text-indigo-600 hover:bg-neutral-100'
                }`}
              >
                <KeyRound className="w-4 h-4" />
                <span>Quick Sign In (balakraj46@gmail.com)</span>
              </button>
            </div>
          )}

          {/* Toggles */}
          <div className="mt-8 text-center">
            {view === 'login' && (
              <p className="text-xs text-neutral-400">
                Don't have an account?{' '}
                <button
                  id="toggle-register-btn"
                  onClick={() => setView('register')}
                  className="font-bold text-indigo-400 hover:text-indigo-500 transition-colors cursor-pointer"
                >
                  Create one now
                </button>
              </p>
            )}
            {(view === 'register' || view === 'forgot' || view === 'reset') && (
              <p className="text-xs text-neutral-400">
                Already have an account?{' '}
                <button
                  id="toggle-login-btn"
                  onClick={() => setView('login')}
                  className="font-bold text-indigo-400 hover:text-indigo-500 transition-colors cursor-pointer"
                >
                  Sign in instead
                </button>
              </p>
            )}
          </div>

        </div>
      </motion.div>
    </div>
  );
}
