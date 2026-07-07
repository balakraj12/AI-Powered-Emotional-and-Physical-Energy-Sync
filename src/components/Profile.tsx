import React, { useState } from 'react';
import { motion } from 'motion/react';
import { UserCircle, ShieldCheck, Mail, Edit3, Trash2, Award, Zap, Activity, RefreshCw, AlertTriangle } from 'lucide-react';
import { UserProfile } from '../types';
import { api } from '../lib/api';

interface ProfileProps {
  user: UserProfile;
  setUser: React.Dispatch<React.SetStateAction<UserProfile>>;
  isDarkMode: boolean;
}

export default function Profile({ user, setUser, isDarkMode }: ProfileProps) {
  const [username, setUsername] = useState(user.username);
  const [bio, setBio] = useState(user.bio);
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);
    setError('');

    try {
      const res = await api.updateProfile({
        username: username.trim(),
        bio: bio.trim(),
      });
      if (res.success && res.user) {
        setUser(res.user);
        setSuccess(true);
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to update profile. Please try a different username.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10">
      
      {/* Profile Overview Card (Left / Col-Span-4) */}
      <div className="lg:col-span-4 space-y-6">
        <div className={`p-6 rounded-3xl border text-center ${isDarkMode ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200'}`}>
          <div className="relative w-24 h-24 mx-auto mb-4">
            <img
              src={user.avatarUrl}
              alt={user.username}
              className="w-full h-full rounded-full border-4 border-indigo-600/20 object-cover shadow-lg"
            />
            <div className="absolute bottom-0 right-0 p-1.5 rounded-full bg-indigo-600 text-white shadow-md">
              <Award className="w-4 h-4" />
            </div>
          </div>

          <h3 className="font-display font-bold text-lg">{user.username}</h3>
          <p className="text-xs text-neutral-400 mt-1 font-mono">{user.email}</p>

          <p className="text-xs text-neutral-400 mt-4 leading-relaxed italic">
            "{user.bio || 'Enterprise engineer syncing brain-energy workflows for peak output daily.'}"
          </p>

          <div className="grid grid-cols-2 gap-4 mt-6 border-t border-neutral-850 pt-6">
            <div className="text-center">
              <span className="text-[10px] text-neutral-500 uppercase font-bold tracking-wider">Sync Streak</span>
              <p className="text-xl font-black text-indigo-500 mt-1">{user.currentStreak} Days</p>
            </div>
            <div className="text-center">
              <span className="text-[10px] text-neutral-500 uppercase font-bold tracking-wider">Mins Synced</span>
              <p className="text-xl font-black text-cyan-400 mt-1">{user.totalMinutesSynced}m</p>
            </div>
          </div>
        </div>

        {/* Cognitive Achievements List */}
        <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200'}`}>
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-4.5 h-4.5 text-indigo-500" />
            <h4 className="text-xs font-bold uppercase text-neutral-400 tracking-wider">Unlocked Sync Seals</h4>
          </div>

          <div className="space-y-3">
            {[
              { title: 'Somatic Pioneer', desc: 'Sync focused work logs 3 days in a row.', unlocked: true },
              { title: 'Hyper-Resonant Flow', desc: 'Accumulate over 200 logged focus minutes.', unlocked: true },
              { title: 'Zen Aligner', desc: 'Complete over 10 breathing rest routines.', unlocked: false }
            ].map((seal, idx) => (
              <div key={idx} className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                seal.unlocked 
                  ? 'bg-indigo-500/5 border-indigo-500/10' 
                  : 'opacity-50 border-neutral-850'
              }`}>
                <div>
                  <h5 className="text-xs font-bold">{seal.title}</h5>
                  <p className="text-[10px] text-neutral-400 mt-0.5">{seal.desc}</p>
                </div>
                {seal.unlocked && <ShieldCheck className="w-4 h-4 text-emerald-500" />}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Edit Profile Controls (Right / Col-Span-8) */}
      <div className="lg:col-span-8">
        <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200'}`}>
          <div className="flex items-center gap-2 mb-6">
            <Edit3 className="w-5 h-5 text-indigo-500" />
            <h3 className="font-display font-bold text-lg">Edit Somatic Identity</h3>
          </div>

          {success && (
            <div className="p-4 mb-6 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-emerald-500 text-xs font-bold flex items-center gap-2 animate-fade-in">
              <ShieldCheck className="w-4 h-4" /> Identity details updated successfully.
            </div>
          )}

          {error && (
            <div className="p-4 mb-6 rounded-xl border border-rose-500/20 bg-rose-500/5 text-rose-500 text-xs font-bold flex items-center gap-2 animate-fade-in">
              <AlertTriangle className="w-4.5 h-4.5 text-rose-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleUpdateProfile} className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-[10px] font-bold uppercase text-neutral-400 mb-2">Authenticated Email</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-3.5 w-4 h-4 text-neutral-500" />
                  <input
                    type="email"
                    disabled
                    value={user.email}
                    className="w-full pl-11 pr-4 py-3 rounded-xl border text-xs font-semibold bg-neutral-900/50 border-neutral-850 text-neutral-500 cursor-not-allowed"
                  />
                </div>
                <span className="text-[10px] text-neutral-500 mt-1.5 block">Emails are tied directly to secure JWT accounts.</span>
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase text-neutral-400 mb-2">Display Username</label>
                <div className="relative">
                  <UserCircle className="absolute left-4 top-3.5 w-4 h-4 text-neutral-500" />
                  <input
                    id="profile-username"
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. balakraj46"
                    className={`w-full pl-11 pr-4 py-3 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all ${
                      isDarkMode ? 'bg-neutral-950 border-neutral-850 text-white placeholder-neutral-600 focus:border-indigo-500' : 'bg-neutral-50 border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:border-indigo-500'
                    }`}
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-neutral-400 mb-2">Identity Motto / Bio</label>
              <textarea
                id="profile-bio"
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Enterprise engineer syncing brain-energy workflows for peak output daily."
                className={`w-full p-4 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all ${
                  isDarkMode ? 'bg-neutral-950 border-neutral-850 text-white placeholder-neutral-600 focus:border-indigo-500' : 'bg-neutral-50 border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:border-indigo-500'
                }`}
              />
            </div>

            <button
              id="profile-submit-btn"
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-600/50 text-white text-xs font-bold shadow-lg shadow-indigo-600/15 hover:shadow-indigo-600/30 transition-all cursor-pointer flex items-center gap-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Saving details...</span>
                </>
              ) : (
                'Update Somatic Profile'
              )}
            </button>
          </form>
        </div>
      </div>

    </div>
  );
}
