import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, 
  CameraOff, 
  Activity, 
  TrendingUp, 
  Compass, 
  Eye, 
  RefreshCw, 
  Video, 
  Sparkles, 
  Info,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import { useWebcamBiometrics } from '../../hooks/useWebcamBiometrics';
import { EmotionalState } from '../../types';

interface WebcamBiometricMonitorProps {
  currentEmotion: EmotionalState;
  setCurrentEmotion: (val: EmotionalState) => void;
  currentPhysical: number;
  setCurrentPhysical: (val: number) => void;
  isDarkMode: boolean;
}

const GET_EMOTION_COLOR = (emo: string) => {
  switch (emo) {
    case 'Neutral': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20';
    case 'Happy': return 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20';
    case 'Sad': return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20';
    case 'Stressed': return 'text-rose-400 bg-rose-500/10 border-rose-500/20';
    case 'Tired': return 'text-amber-400 bg-amber-500/10 border-amber-500/20';
    default: return 'text-neutral-400 bg-neutral-500/10 border-neutral-500/20';
  }
};

export default function WebcamBiometricMonitor({
  currentEmotion,
  setCurrentEmotion,
  currentPhysical,
  setCurrentPhysical,
  isDarkMode
}: WebcamBiometricMonitorProps) {
  const [autoSync, setAutoSync] = useState(true);

  // Load state and action refs from our high-throughput Custom Hook
  const {
    isActive,
    isLoading,
    error,
    metrics,
    videoRef,
    canvasRef,
    startCamera,
    stopCamera
  } = useWebcamBiometrics({
    currentEmotion,
    setCurrentEmotion,
    currentPhysical,
    setCurrentPhysical,
    autoSync
  });

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="p-6 rounded-3xl border border-white/5 bg-neutral-900/30 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] flex flex-col justify-between h-full relative overflow-hidden group"
    >
      {/* Visual neon ambient decoration */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 animate-pulse">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-400 font-mono">
                Somatic Biometric Vision Sync
              </h3>
              <p className="text-[9px] text-neutral-500 font-mono uppercase mt-0.5">
                REAL-TIME MACHINE LEARNING COHERENCE
              </p>
            </div>
          </div>
          
          <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-neutral-950/60 border border-white/5 text-[9px] font-mono font-bold text-neutral-400">
            <span className={`w-1.5 h-1.5 rounded-full ${isActive ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`} />
            <span>{isActive ? 'ACTIVE TRACKING' : 'OFFLINE'}</span>
          </span>
        </div>

        <p className="text-xs text-neutral-400 leading-relaxed">
          Unlock fully automated workspace synchronization. Uses your local browser CPU/GPU to analyze blinking thresholds, head tilt variables, and micro-facial expressions without sending camera images online.
        </p>

        {/* 2. Interactive Viewport & Config Group */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          
          {/* Left Viewport (7 cols) */}
          <div className="md:col-span-7 flex flex-col gap-4">
            <div className="relative w-full aspect-[4/3] rounded-2xl bg-neutral-950 border border-white/5 overflow-hidden shadow-inner group/viewport">
              {/* Invisible hidden video tag feed */}
              <video
                ref={videoRef}
                playsInline
                muted
                className="hidden"
              />

              {/* Render dynamic canvas vector layers */}
              <canvas
                ref={canvasRef}
                width={640}
                height={480}
                className="w-full h-full object-cover transform scale-x-[-1]"
              />

              {/* Loader Overlay */}
              {isLoading && (
                <div className="absolute inset-0 bg-neutral-950/80 backdrop-blur-sm flex flex-col items-center justify-center text-center gap-3">
                  <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin" />
                  <p className="text-xs text-neutral-400 font-mono">Calibrating Local WASM Kernels...</p>
                </div>
              )}

              {/* Inactive overlay state with CTA */}
              {!isActive && !isLoading && (
                <div className="absolute inset-0 bg-neutral-950/70 backdrop-blur-sm flex flex-col items-center justify-center text-center p-6 gap-4">
                  <div className="w-12 h-12 rounded-full bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/15">
                    <Video className="w-6 h-6 animate-pulse" />
                  </div>
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">Webcam Module Offline</h4>
                    <p className="text-[11px] text-neutral-500 max-w-xs leading-relaxed">
                      Enable real-time tracking of mental focus, emotional vibes, and fatigue patterns completely locally inside your browser.
                    </p>
                  </div>
                  <motion.button
                    id="webcam-camera-trigger-start"
                    onClick={startCamera}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-[10px] uppercase tracking-wider transition-all shadow-lg shadow-indigo-600/20 cursor-pointer"
                  >
                    Initialize Webcam Feed
                  </motion.button>
                </div>
              )}

              {/* Safe local processing security flag */}
              {isActive && (
                <div className="absolute bottom-3 left-3 px-2 py-1 rounded bg-black/60 backdrop-blur-md border border-white/5 flex items-center gap-1.5 text-[9px] font-mono text-neutral-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>LOCAL ON-DEVICE ENGINE</span>
                </div>
              )}
            </div>

            {/* Config Checkboxes */}
            {isActive && (
              <div className="flex flex-wrap gap-4 justify-between items-center bg-neutral-950/30 p-3 rounded-xl border border-white/5">
                <div className="flex items-center gap-2">
                  <input
                    id="auto-sync-checkbox"
                    type="checkbox"
                    checked={autoSync}
                    onChange={(e) => setAutoSync(e.target.checked)}
                    className="w-4 h-4 rounded border-white/5 bg-neutral-900 text-indigo-600 focus:ring-0 focus:ring-offset-0 cursor-pointer"
                  />
                  <label htmlFor="auto-sync-checkbox" className="text-[11px] font-mono text-neutral-300 font-semibold cursor-pointer">
                    Sync to workspace in real-time
                  </label>
                </div>

                <button
                  id="webcam-camera-trigger-stop"
                  onClick={stopCamera}
                  className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 font-mono text-[9px] uppercase tracking-widest cursor-pointer transition-all"
                >
                  Terminate Camera
                </button>
              </div>
            )}
          </div>

          {/* Right Metrics panel (5 cols) */}
          <div className="md:col-span-5 space-y-4">
            
            {/* Real-time classified emotion label */}
            <div className="p-4 rounded-2xl bg-neutral-950/40 border border-white/5 space-y-2">
              <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-wider font-bold">Emotion Classifier</span>
              <div className="flex items-center justify-between">
                <span className={`text-sm font-extrabold px-3 py-1 rounded-full border ${GET_EMOTION_COLOR(metrics.emotion)} font-mono`}>
                  {metrics.emotion === 'Neutral' ? '🌿 Neutral' :
                   metrics.emotion === 'Happy' ? '🚀 Happy' :
                   metrics.emotion === 'Sad' ? '🧘 Sad' :
                   metrics.emotion === 'Stressed' ? '⚡ Stressed' : '🧘 Tired'}
                </span>
                <div className="text-right">
                  <span className="text-xs font-mono font-bold text-white">{metrics.emotionConfidence}%</span>
                  <p className="text-[8px] text-neutral-500 uppercase font-mono">confidence</p>
                </div>
              </div>
            </div>

            {/* Progress Gauges */}
            <div className="p-4 rounded-2xl bg-neutral-950/40 border border-white/5 space-y-4">
              
              {/* Focus Quotient */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[10px] font-mono">
                  <span className="text-neutral-500 font-bold uppercase">Focus Quotient</span>
                  <span className="text-indigo-400 font-extrabold">{metrics.focusScore}%</span>
                </div>
                <div className="w-full h-1.5 bg-neutral-900 rounded-full overflow-hidden border border-white/5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${metrics.focusScore}%` }}
                    transition={{ duration: 0.4 }}
                    className="h-full bg-gradient-to-r from-indigo-500 to-cyan-400 rounded-full"
                  />
                </div>
              </div>

              {/* Fatigue Index */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center text-[10px] font-mono">
                  <span className="text-neutral-500 font-bold uppercase">Fatigue index</span>
                  <span className={`font-extrabold ${metrics.fatigueIndex > 50 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {metrics.fatigueIndex}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-neutral-900 rounded-full overflow-hidden border border-white/5">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${metrics.fatigueIndex}%` }}
                    transition={{ duration: 0.4 }}
                    className={`h-full rounded-full bg-gradient-to-r ${
                      metrics.fatigueIndex > 50 
                        ? 'from-amber-500 to-rose-500' 
                        : 'from-emerald-500 to-teal-400'
                    }`}
                  />
                </div>
              </div>
            </div>

            {/* Neural math indicators */}
            <div className="p-4 rounded-2xl bg-neutral-950/40 border border-white/5 grid grid-cols-2 gap-4">
              
              <div className="space-y-0.5">
                <span className="text-[8px] text-neutral-500 uppercase font-mono font-bold">Blink Frequency</span>
                <p className="text-base font-extrabold text-white font-mono">{metrics.blinkRate} <span className="text-[10px] text-neutral-400 font-normal">bpm</span></p>
              </div>

              <div className="space-y-0.5">
                <span className="text-[8px] text-neutral-500 uppercase font-mono font-bold">Yawn indicators</span>
                <p className="text-base font-extrabold text-white font-mono">{metrics.yawnCount} <span className="text-[10px] text-neutral-400 font-normal">ywns</span></p>
              </div>

              <div className="space-y-0.5 col-span-2 border-t border-white/5 pt-3">
                <span className="text-[8px] text-neutral-500 uppercase font-mono font-bold block mb-1">Head Orientation (Yaw, Pitch)</span>
                <div className="flex gap-4 text-[10px] font-mono text-neutral-400">
                  <span>Yaw: <span className="text-white font-bold">{Math.round(metrics.headRotation.yaw)}°</span></span>
                  <span>Pitch: <span className="text-white font-bold">{Math.round(metrics.headRotation.pitch)}°</span></span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </motion.div>
  );
}
