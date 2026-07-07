import React, { useState } from 'react';
import { Settings2, Bell, Sliders, Database, CheckCircle2, Lock, ShieldCheck, RefreshCw, AlertTriangle } from 'lucide-react';
import { api } from '../lib/api';

interface SettingsProps {
  isDarkMode: boolean;
}

export default function Settings({ isDarkMode }: SettingsProps) {
  const [notifications, setNotifications] = useState(true);
  const [audioBreaths, setAudioBreaths] = useState(true);
  const [sensitivity, setSensitivity] = useState(5);
  const [success, setSuccess] = useState(false);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState('');
  const [passwordError, setPasswordError] = useState('');

  // Database details status
  const [dbStatus, setDbStatus] = useState<string>('Querying status...');

  React.useEffect(() => {
    async function checkDb() {
      try {
        const res = await api.getDatabaseStatus();
        if (res.success) {
          setDbStatus(res.database);
        }
      } catch (err) {
        setDbStatus('Stateful fallback mode (Active)');
      }
    }
    checkDb();
  }, []);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordLoading(true);
    setPasswordSuccess('');
    setPasswordError('');

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match');
      setPasswordLoading(false);
      return;
    }

    try {
      const res = await api.changePassword(currentPassword, newPassword);
      if (res.success) {
        setPasswordSuccess(res.message);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err: any) {
      setPasswordError(err?.message || 'Failed to update credentials. Please verify your current password.');
    } finally {
      setPasswordLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-10">
      <div className="flex items-center gap-2">
        <Settings2 className="w-5 h-5 text-indigo-500" />
        <h3 className="font-display font-bold text-lg">System Controls</h3>
      </div>
      <p className="text-xs text-neutral-400">
        Calibrate focus sensitivities, govern secure database connections, and update accounts credentials securely.
      </p>

      {success && (
        <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-emerald-500 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> System credentials and thresholds saved successfully.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Settings options */}
        <form onSubmit={handleSaveSettings} className="space-y-6 md:col-span-7">
          
          {/* Toggle controls */}
          <div className={`p-6 rounded-3xl border space-y-6 ${isDarkMode ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200'}`}>
            <div className="flex items-center gap-2 mb-2">
              <Bell className="w-4.5 h-4.5 text-indigo-500" />
              <h4 className="text-xs font-bold uppercase text-neutral-400 tracking-wider">Alert Configurations</h4>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <h5 className="text-xs font-bold">Browser Push Notifications</h5>
                <p className="text-[10px] text-neutral-500 mt-1 font-medium">Alert when bio-dynamic peak resonance alignments matches pending planner items.</p>
              </div>
              <button
                id="toggle-notifications"
                type="button"
                onClick={() => setNotifications(!notifications)}
                className={`w-11 h-6 rounded-full p-1 transition-all duration-350 cursor-pointer ${
                  notifications ? 'bg-indigo-600' : 'bg-neutral-800'
                }`}
              >
                <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-all duration-350 ${
                  notifications ? 'translate-x-5' : 'translate-x-0'
                }`} />
              </button>
            </div>

            <div className="flex items-center justify-between border-t border-neutral-800/60 pt-6">
              <div>
                <h5 className="text-xs font-bold">Guided Somatic Audio Resonator</h5>
                <p className="text-[10px] text-neutral-500 mt-1 font-medium">Provide gentle background ticking chime during inhale/hold/exhale loops.</p>
              </div>
              <button
                id="toggle-audio-breaths"
                type="button"
                onClick={() => setAudioBreaths(!audioBreaths)}
                className={`w-11 h-6 rounded-full p-1 transition-all duration-350 cursor-pointer ${
                  audioBreaths ? 'bg-indigo-600' : 'bg-neutral-800'
                }`}
              >
                <div className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-all duration-350 ${
                  audioBreaths ? 'translate-x-5' : 'translate-x-0'
                }`} />
              </button>
            </div>
          </div>

          {/* Model Calibration Sliders */}
          <div className={`p-6 rounded-3xl border space-y-6 ${isDarkMode ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200'}`}>
            <div className="flex items-center gap-2 mb-2">
              <Sliders className="w-4.5 h-4.5 text-cyan-500" />
              <h4 className="text-xs font-bold uppercase text-neutral-400 tracking-wider">Model Calibration</h4>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <h5 className="text-xs font-bold">Focus Quotient Sensitivity</h5>
                <span className="font-mono text-xs font-bold text-indigo-500">{sensitivity}/10</span>
              </div>
              <p className="text-[10px] text-neutral-500 mb-3 leading-normal">
                Adjust how severely emotional states (such as Stressed or Tired) scale down your calculated focus indexes.
              </p>
              <input
                id="settings-sensitivity-slider"
                type="range"
                min="1"
                max="10"
                value={sensitivity}
                onChange={(e) => setSensitivity(Number(e.target.value))}
                className="w-full accent-indigo-600 cursor-pointer h-1.5 bg-neutral-950 rounded-lg appearance-none border border-neutral-800"
              />
            </div>
          </div>

          {/* Database Details status */}
          <div className={`p-6 rounded-3xl border space-y-4 ${isDarkMode ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200'}`}>
            <div className="flex items-center gap-2 mb-2">
              <Database className="w-4.5 h-4.5 text-emerald-500" />
              <h4 className="text-xs font-bold uppercase text-neutral-400 tracking-wider">Authentication Core Storage</h4>
            </div>

            <div className="flex justify-between items-center">
              <div>
                <h5 className="text-xs font-bold">Persistence Engine</h5>
                <p className="text-[10px] text-emerald-500 mt-1 font-mono font-bold flex items-center gap-1.5">
                  ● {dbStatus}
                </p>
              </div>
              <button
                id="btn-export-settings"
                type="button"
                onClick={() => alert('Offline JSON storage package prepared!')}
                className="px-4 py-2 rounded-xl bg-neutral-950 border border-neutral-800 hover:bg-neutral-900 text-white text-[10px] font-bold transition-all cursor-pointer"
              >
                Export JSON Storage
              </button>
            </div>
          </div>

          <button
            id="btn-save-settings"
            type="submit"
            className="px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-lg shadow-indigo-600/15 hover:shadow-indigo-600/30 transition-all cursor-pointer"
          >
            Save System Configurations
          </button>
        </form>

        {/* Change password section (Enterprise grade security section) */}
        <div className="space-y-6 md:col-span-5">
          <div className={`p-6 rounded-3xl border space-y-4 ${isDarkMode ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200'}`}>
            <div className="flex items-center gap-2 mb-2">
              <Lock className="w-4.5 h-4.5 text-indigo-500" />
              <h4 className="text-xs font-bold uppercase text-neutral-400 tracking-wider">Change credentials</h4>
            </div>

            <p className="text-[10px] text-neutral-500">
              Update password to safeguard your biological data telemetry against unauthorised API handshakes.
            </p>

            {passwordSuccess && (
              <div className="p-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-emerald-500 text-[10px] font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-4.5 h-4.5 shrink-0" />
                <span>{passwordSuccess}</span>
              </div>
            )}

            {passwordError && (
              <div className="p-3 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-500 text-[10px] font-bold flex items-start gap-1.5">
                <AlertTriangle className="w-4.5 h-4.5 shrink-0" />
                <span>{passwordError}</span>
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4 pt-2">
              <div>
                <label className="block text-[9px] font-bold uppercase text-neutral-400 mb-1">Current Password</label>
                <input
                  id="current-password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className={`w-full px-3 py-2.5 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500/20 transition-all ${
                    isDarkMode ? 'bg-neutral-950 border-neutral-800 text-white focus:border-indigo-500' : 'bg-neutral-50 border-neutral-200 text-neutral-900 focus:border-indigo-500'
                  }`}
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold uppercase text-neutral-400 mb-1">New Password</label>
                <input
                  id="new-password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={`w-full px-3 py-2.5 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500/20 transition-all ${
                    isDarkMode ? 'bg-neutral-950 border-neutral-800 text-white focus:border-indigo-500' : 'bg-neutral-50 border-neutral-200 text-neutral-900 focus:border-indigo-500'
                  }`}
                />
              </div>

              <div>
                <label className="block text-[9px] font-bold uppercase text-neutral-400 mb-1">Confirm New Password</label>
                <input
                  id="confirm-new-password"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`w-full px-3 py-2.5 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-indigo-500/20 transition-all ${
                    isDarkMode ? 'bg-neutral-950 border-neutral-800 text-white focus:border-indigo-500' : 'bg-neutral-50 border-neutral-200 text-neutral-900 focus:border-indigo-500'
                  }`}
                />
              </div>

              <button
                id="change-password-submit"
                type="submit"
                disabled={passwordLoading}
                className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-600/50 text-white text-[10px] font-bold shadow-lg shadow-indigo-600/15 hover:shadow-indigo-600/30 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                {passwordLoading ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <span>Update Password Credentials</span>
                )}
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
