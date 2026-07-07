import React, { useState } from 'react';
import { motion } from 'motion/react';
import { SOMATIC_ARCHITECTURE_DETAILS } from '../../lib/ml';
import { Terminal, Database, Activity, GitBranch, Cpu } from 'lucide-react';

export default function SomaticArchitecture() {
  const [activeTab, setActiveTab] = useState<'pipeline' | 'diagram' | 'math'>('pipeline');

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="p-6 rounded-3xl border border-white/5 bg-neutral-900/30 backdrop-blur-xl shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] space-y-6 relative overflow-hidden"
    >
      {/* Decorative light flare */}
      <div className="absolute bottom-0 left-10 w-24 h-24 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />

      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-400">
            <Cpu className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-300 font-mono">
              On-Device Analysis Engine
            </h3>
            <p className="text-[10px] text-neutral-500 font-mono mt-0.5 uppercase">
              TensorFlow.js + WASM Edge Pipeline
            </p>
          </div>
        </div>

        {/* Dynamic tabs */}
        <div className="flex gap-1.5 bg-neutral-950/60 p-1 rounded-xl border border-white/5">
          {(['pipeline', 'diagram', 'math'] as const).map((tab) => (
            <button
              key={tab}
              id={`somatic-arch-tab-${tab}`}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1 rounded-lg text-[9px] font-mono font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeTab === tab
                  ? 'bg-indigo-600 text-white'
                  : 'text-neutral-500 hover:text-neutral-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Contents */}
      <div className="min-h-[220px]">
        {activeTab === 'pipeline' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SOMATIC_ARCHITECTURE_DETAILS.neuralPipeline.map((step, idx) => (
              <div 
                key={idx} 
                className="p-4 rounded-xl bg-neutral-950/40 border border-white/5 space-y-1.5 hover:border-white/10 transition-all group"
              >
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-mono text-cyan-400 font-bold">{step.stage}</span>
                  <span className="text-[8px] font-mono bg-indigo-500/10 text-indigo-400 px-1.5 py-0.5 rounded border border-indigo-500/15">
                    {step.tech}
                  </span>
                </div>
                <p className="text-xs text-neutral-400 leading-relaxed pt-0.5">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'diagram' && (
          <div className="rounded-xl bg-neutral-950 p-4 border border-white/5 overflow-x-auto">
            <pre className="text-[9px] font-mono text-cyan-400/90 leading-tight">
              {SOMATIC_ARCHITECTURE_DETAILS.dataFlowDiagram}
            </pre>
          </div>
        )}

        {activeTab === 'math' && (
          <div className="space-y-4">
            {/* EAR */}
            <div className="p-4 rounded-xl bg-neutral-950/40 border border-white/5 space-y-2">
              <div className="flex justify-between items-center border-b border-white/5 pb-1.5">
                <span className="text-[10px] font-mono font-bold text-neutral-300 uppercase">Eye Aspect Ratio (EAR) Formula</span>
                <span className="text-[9px] font-mono text-emerald-400 font-bold">Fatigue & Blink Trigger</span>
              </div>
              <div className="py-2 flex items-center justify-center bg-neutral-950/50 rounded-lg border border-white/5">
                <code className="text-xs font-mono text-cyan-400">
                  EAR = (|p2 - p6| + |p3 - p5|) / (2 * |p1 - p4|)
                </code>
              </div>
              <p className="text-[11px] text-neutral-400 leading-relaxed">
                Computes the ratio of eye height relative to width. High levels of fatigue trigger when values consistently drop below 0.16, indicating eye closure patterns.
              </p>
            </div>

            {/* MAR */}
            <div className="p-4 rounded-xl bg-neutral-950/40 border border-white/5 space-y-2">
              <div className="flex justify-between items-center border-b border-white/5 pb-1.5">
                <span className="text-[10px] font-mono font-bold text-neutral-300 uppercase">Mouth Aspect Ratio (MAR) Formula</span>
                <span className="text-[9px] font-mono text-amber-400 font-bold">Yawn Sensor Trigger</span>
              </div>
              <div className="py-2 flex items-center justify-center bg-neutral-950/50 rounded-lg border border-white/5">
                <code className="text-xs font-mono text-cyan-400">
                  MAR = (|p2 - p8| + |p3 - p7| + |p4 - p6|) / (2 * |p1 - p5|)
                </code>
              </div>
              <p className="text-[11px] text-neutral-400 leading-relaxed">
                Measures maximum vertical mouth elongation to register yawning events. Coupled with eye-blink tracking to classify severe fatigue states and suggest somatic rest periods.
              </p>
            </div>
          </div>
        )}
      </div>
    </motion.div>
  );
}
