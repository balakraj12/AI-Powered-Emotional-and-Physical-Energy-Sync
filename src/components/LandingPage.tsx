import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { Brain, Sparkles, Activity, Shield, Users, Zap, CheckCircle2, ArrowRight } from 'lucide-react';
import { EmotionalState } from '../types';
import { useTheme } from '../contexts/ThemeContext';

interface LandingPageProps {
  onStart?: (tab: 'login' | 'register') => void;
  isDarkMode?: boolean;
}

export default function LandingPage({ onStart, isDarkMode: propIsDarkMode }: LandingPageProps) {
  const navigate = useNavigate();
  const { isDarkMode: contextIsDarkMode } = useTheme();
  const isDarkMode = propIsDarkMode !== undefined ? propIsDarkMode : contextIsDarkMode;

  const [energySlider, setEnergySlider] = useState<number>(5);
  const [emotion, setEmotion] = useState<EmotionalState>('Focused');

  const handleStart = (tab: 'login' | 'register') => {
    if (onStart) {
      onStart(tab);
    } else {
      navigate(`/${tab}`);
    }
  };

  // Interactive Sync Simulation for Landing Page
  const getSyncStateMessage = () => {
    if (energySlider <= 3 && emotion === 'Tired') {
      return {
        title: 'Deep Restoration Phase',
        desc: 'Low physical energy & tired emotional state. Focus on passive reading or light administrative work. Avoid high-stress tasks.',
        color: 'from-amber-400 to-orange-500',
        bg: 'rgba(245, 158, 11, 0.1)',
        emoji: '🧘'
      };
    }
    if (energySlider >= 8 && emotion === 'Energetic') {
      return {
        title: 'Peak flow Velocity',
        desc: 'Hyper-aligned physical stamina and radiant emotional drive. Best time to tackle complex architecture, design systems, or coding blocks.',
        color: 'from-emerald-400 to-teal-500',
        bg: 'rgba(16, 185, 129, 0.1)',
        emoji: '🚀'
      };
    }
    if (emotion === 'Stressed') {
      return {
        title: 'High Burnout Risk Alert',
        desc: 'Elevated emotional tension. We recommend brief Box Breathing. Avoid multi-tasking and lower physical stamina output.',
        color: 'from-rose-400 to-pink-500',
        bg: 'rgba(244, 63, 94, 0.1)',
        emoji: '⚡'
      };
    }
    if (emotion === 'Focused') {
      return {
        title: 'Optimal Deep-Focus Alignment',
        desc: 'High concentration capacity. Sync with medium-to-high difficulty work items. Minimize external screen time and notification alerts.',
        color: 'from-violet-500 to-indigo-600',
        bg: 'rgba(139, 92, 246, 0.1)',
        emoji: '🧠'
      };
    }
    return {
      title: 'Balanced Moderate Sync',
      desc: 'Moderate physical baseline and calm mindset. Perfect for structured meetings, team syncs, and refining task documentation.',
      color: 'from-sky-400 to-indigo-500',
      bg: 'rgba(56, 189, 248, 0.1)',
      emoji: '🌿'
    };
  };

  const syncState = getSyncStateMessage();

  return (
    <div className={`min-h-screen font-sans ${isDarkMode ? 'bg-neutral-950 text-white' : 'bg-neutral-50 text-neutral-950'} transition-colors duration-300`}>
      {/* Navbar */}
      <header className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between border-b border-neutral-800/10 dark:border-neutral-800/50">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-cyan-400">
            Synapse
          </span>
        </div>
        <div className="flex items-center gap-4">
          <button 
            id="nav-login-btn"
            onClick={() => handleStart('login')}
            className={`px-4 py-2 text-sm font-medium hover:text-indigo-500 transition-colors cursor-pointer ${isDarkMode ? 'text-neutral-300' : 'text-neutral-600'}`}
          >
            Sign In
          </button>
          <button 
            id="nav-get-started-btn"
            onClick={() => handleStart('register')}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium shadow-lg hover:shadow-indigo-500/20 transition-all cursor-pointer"
          >
            Get Started
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-6 pt-16 pb-20 text-center relative overflow-hidden">
        {/* Decorative Gradients */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-indigo-500/10 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-cyan-500/10 blur-[100px] rounded-full pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-indigo-500/20 bg-indigo-500/5 text-indigo-400 text-xs font-semibold mb-6">
            <Sparkles className="w-3.5 h-3.5" /> Enterprise-Grade Cognitive Sync Engine
          </div>

          <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tight max-w-4xl mx-auto mb-6 leading-[1.1]">
            Synchronize Your{' '}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400">
              Mental & Physical
            </span>{' '}
            Energies
          </h1>

          <p className="text-lg md:text-xl text-neutral-400 max-w-2xl mx-auto mb-10 font-normal leading-relaxed">
            The intelligent workspace that maps bio-emotional flows, optimizes task allocation in real-time, and generates personalized ML insights for peak distraction-free productivity.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
            <button 
              id="hero-get-started-btn"
              onClick={() => handleStart('register')}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-medium shadow-lg shadow-indigo-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer group"
            >
              Start Synchronizing <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
            <a 
              href="#interactive-demo"
              className={`w-full sm:w-auto px-8 py-4 rounded-xl border border-neutral-800 hover:bg-neutral-800/10 font-medium transition-all cursor-pointer ${isDarkMode ? 'text-neutral-300' : 'text-neutral-700 border-neutral-300'}`}
            >
              Live Demo
            </a>
          </div>
        </motion.div>

        {/* Feature Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left">
          {[
            {
              icon: <Brain className="w-6 h-6 text-indigo-500" />,
              title: 'Emotional Mapping',
              desc: 'Log and monitor visual metrics tracking your cognitive mood fluctuations, focus indices, and stress coefficients.'
            },
            {
              icon: <Activity className="w-6 h-6 text-cyan-500" />,
              title: 'Physical Rhythm Tracking',
              desc: 'Chart your somatic energy levels, sleep alignments, and cardiovascular baselines to predict productivity peaks.'
            },
            {
              icon: <Sparkles className="w-6 h-6 text-emerald-500" />,
              title: 'Cognitive Optimization',
              desc: 'Receive dynamic suggestions matching task priorities against current biometric and somatic energy metrics.'
            }
          ].map((feat, idx) => (
            <motion.div
              key={idx}
              id={`feature-card-${idx}`}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.15 }}
              className={`p-8 rounded-2xl border ${isDarkMode ? 'bg-neutral-900/50 border-neutral-800' : 'bg-white border-neutral-200'} hover:border-indigo-500/30 transition-all group`}
            >
              <div className="p-3 rounded-xl bg-indigo-500/5 w-fit mb-5 group-hover:scale-110 transition-transform">
                {feat.icon}
              </div>
              <h3 className="text-xl font-bold mb-3 font-display">{feat.title}</h3>
              <p className={`text-sm leading-relaxed ${isDarkMode ? 'text-neutral-400' : 'text-neutral-600'}`}>{feat.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Interactive Sync Demo */}
      <section id="interactive-demo" className={`py-20 border-t border-b ${isDarkMode ? 'bg-neutral-900/30 border-neutral-900' : 'bg-neutral-100 border-neutral-200'}`}>
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">
              Experience the Sync Engine
            </h2>
            <p className="text-neutral-400 max-w-lg mx-auto">
              Simulate how our intelligent sync engine realigns priorities dynamically based on your physical fatigue and emotional capacity.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Input Side */}
            <div className="lg:col-span-5 space-y-8">
              <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-neutral-950 border-neutral-800' : 'bg-white border-neutral-200'} shadow-sm`}>
                <div className="flex items-center gap-2 mb-4">
                  <Activity className="w-5 h-5 text-cyan-500" />
                  <span className="text-sm font-bold tracking-wider uppercase text-cyan-500">Physical Energy</span>
                </div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-xs text-neutral-400">Fatigued / Sleepy</span>
                  <span className="text-xs text-neutral-400">Peak Athletic / Alert</span>
                </div>
                <input
                  id="landing-energy-slider"
                  type="range"
                  min="1"
                  max="10"
                  value={energySlider}
                  onChange={(e) => setEnergySlider(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer h-2 bg-neutral-800 rounded-lg appearance-none"
                />
                <div className="mt-2 text-right">
                  <span className="font-mono text-lg font-bold text-indigo-500">{energySlider}/10</span>
                </div>
              </div>

              <div className={`p-6 rounded-2xl border ${isDarkMode ? 'bg-neutral-950 border-neutral-800' : 'bg-white border-neutral-200'} shadow-sm`}>
                <div className="flex items-center gap-2 mb-4">
                  <Brain className="w-5 h-5 text-indigo-500" />
                  <span className="text-sm font-bold tracking-wider uppercase text-indigo-500">Emotional State</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-3 xl:grid-cols-5 gap-3">
                  {(['Calm', 'Focused', 'Stressed', 'Energetic', 'Tired'] as EmotionalState[]).map((state) => (
                    <button
                      id={`landing-emotion-${state}`}
                      key={state}
                      onClick={() => setEmotion(state)}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                        emotion === state
                          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/25'
                          : isDarkMode
                          ? 'bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300'
                          : 'bg-neutral-100 hover:bg-neutral-200 border border-neutral-200 text-neutral-700'
                      }`}
                    >
                      {state}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Output Sync Visual Card */}
            <div className="lg:col-span-7">
              <div 
                className="relative p-8 md:p-10 rounded-3xl border overflow-hidden flex flex-col justify-between min-h-[380px] shadow-2xl transition-all duration-500"
                style={{ 
                  backgroundColor: isDarkMode ? 'rgba(10, 10, 10, 0.8)' : 'rgba(255, 255, 255, 0.95)',
                  borderColor: isDarkMode ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.08)'
                }}
              >
                {/* Floating Animated Orb based on levels */}
                <div 
                  className="absolute -right-20 -top-20 w-80 h-80 rounded-full blur-[100px] transition-all duration-700 opacity-60"
                  style={{
                    background: emotion === 'Energetic' ? 'radial-gradient(circle, #10b981 0%, transparent 70%)' :
                                emotion === 'Focused' ? 'radial-gradient(circle, #6366f1 0%, transparent 70%)' :
                                emotion === 'Stressed' ? 'radial-gradient(circle, #f43f5e 0%, transparent 70%)' :
                                emotion === 'Tired' ? 'radial-gradient(circle, #f59e0b 0%, transparent 70%)' :
                                'radial-gradient(circle, #38bdf8 0%, transparent 70%)'
                  }}
                />

                <div className="relative z-10">
                  <div className="flex items-center justify-between mb-8">
                    <span className="text-xs font-mono uppercase tracking-widest text-neutral-500">Live Cognitive Resonance</span>
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-xs font-semibold text-emerald-500">ACTIVE SYNCING</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-4 mb-6">
                    <div className="text-5xl">{syncState.emoji}</div>
                    <div>
                      <h3 className={`text-2xl font-bold font-display bg-clip-text text-transparent bg-gradient-to-r ${syncState.color}`}>
                        {syncState.title}
                      </h3>
                      <p className={`text-sm mt-3 leading-relaxed ${isDarkMode ? 'text-neutral-300' : 'text-neutral-600'}`}>
                        {syncState.desc}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="relative z-10 border-t border-neutral-800/10 dark:border-neutral-800/60 pt-6 mt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs text-neutral-500">Dynamic Recommendation</span>
                      <p className="text-sm font-semibold mt-1">
                        {emotion === 'Stressed' ? 'Mindfulness & Breathing Rest' :
                         emotion === 'Tired' ? 'Low-stimulus Focus Block' :
                         energySlider >= 8 ? 'Complex Strategic Execution' : 'Core Focus Sprint'}
                      </p>
                    </div>
                    <button 
                      id="demo-try-btn"
                      onClick={() => onStart('register')}
                      className="px-5 py-2.5 rounded-xl bg-neutral-900 border border-neutral-800 text-white hover:bg-neutral-800 text-xs font-semibold transition-all cursor-pointer shadow-md flex items-center gap-1.5"
                    >
                      Use Strategy <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust & Proof Section */}
      <section className="max-w-7xl mx-auto px-6 py-20 text-center">
        <h2 className="font-display text-2xl md:text-3xl font-bold mb-12">
          Pristine Features Built for Daily Performance
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { title: 'Zero Latency', desc: 'Secure offline local state syncing paired with high-performance on-device signal processing engines.' },
            { title: 'Strict Privacy', desc: 'Your bio-energetic logs and focus sessions are kept private on client memory.' },
            { title: 'Bespoke UI', desc: 'Gorgeously responsive layouts optimized with fluid micro-interactions and transitions.' },
            { title: 'Deep Analytics', desc: 'Weekly heatmaps and energy-vs-focus alignment charts tracing true performance peaks.' }
          ].map((item, idx) => (
            <div key={idx} className={`p-6 rounded-2xl border text-left ${isDarkMode ? 'bg-neutral-900/40 border-neutral-800/60' : 'bg-white border-neutral-200'}`}>
              <CheckCircle2 className="w-5 h-5 text-indigo-500 mb-3" />
              <h4 className="font-bold text-base mb-1 font-display">{item.title}</h4>
              <p className={`text-xs leading-relaxed ${isDarkMode ? 'text-neutral-400' : 'text-neutral-600'}`}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-neutral-800/10 dark:border-neutral-800/50 py-12 max-w-7xl mx-auto px-6 text-center md:flex md:justify-between md:items-center">
        <p className="text-xs text-neutral-500">&copy; 2026 Synapse Sync Engine. Crafted with Enterprise-grade UI precision.</p>
        <div className="flex justify-center gap-6 mt-4 md:mt-0">
          <a href="#" className="text-xs text-neutral-500 hover:text-indigo-400 transition-colors">Privacy Policy</a>
          <a href="#" className="text-xs text-neutral-500 hover:text-indigo-400 transition-colors">Terms of Use</a>
          <a href="#" className="text-xs text-neutral-500 hover:text-indigo-400 transition-colors">Support API</a>
        </div>
      </footer>
    </div>
  );
}
