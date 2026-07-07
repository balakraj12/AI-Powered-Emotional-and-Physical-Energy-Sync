import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Plus, 
  CheckCircle2, 
  Trash2, 
  Zap, 
  Brain, 
  Activity, 
  ListTodo,
  Sparkles,
  CalendarDays,
  Target
} from 'lucide-react';
import { Task, EmotionalState } from '../types';
import { useNotifications } from '../hooks/useNotifications';

interface TaskPlannerProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  isDarkMode: boolean;
  currentEmotion: EmotionalState;
  currentPhysical: number;
}

export default function TaskPlanner({ tasks, setTasks, isDarkMode, currentEmotion, currentPhysical }: TaskPlannerProps) {
  const { triggerAchievementAlert } = useNotifications();
  const [taskTitle, setTaskTitle] = useState('');
  const [energyReq, setEnergyReq] = useState<'Low' | 'Medium' | 'High'>('Medium');
  const [vibeReq, setVibeReq] = useState<EmotionalState>('Focused');
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      title: taskTitle.trim(),
      energyRequired: energyReq,
      vibeRequired: vibeReq,
      completed: false,
      createdAt: new Date().toISOString()
    };

    setTasks([newTask, ...tasks]);
    setTaskTitle('');
  };

  const handleToggleComplete = (id: string) => {
    setTasks(prev => prev.map(t => {
      if (t.id === id) {
        const nextCompleted = !t.completed;
        if (nextCompleted) {
          triggerAchievementAlert(`Completed: "${t.title}"`);
        }
        return { ...t, completed: nextCompleted };
      }
      return t;
    }));
  };

  const handleDeleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  // Get alignment recommendation based on user's current biological state
  const getBiologicalAlignmentScore = (task: Task) => {
    let score = 100;
    
    // Check energy compatibility
    if (task.energyRequired === 'High' && currentPhysical < 5) score -= 30;
    if (task.energyRequired === 'Low' && currentPhysical >= 8) score -= 15;
    
    // Check mood/vibe compatibility
    if (task.vibeRequired !== currentEmotion) score -= 25;
    
    return Math.max(20, score);
  };

  const filteredTasks = tasks.filter((task) => {
    if (filter === 'pending') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10">
      
      {/* Task Creation & Config Column (Left / Col-Span-4) */}
      <div className="lg:col-span-4 space-y-8">
        <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200'}`}>
          <div className="flex items-center gap-2 mb-4">
            <Plus className="w-5 h-5 text-indigo-500" />
            <h3 className="text-sm font-bold tracking-wider uppercase text-indigo-500">Configure Task</h3>
          </div>

          <form onSubmit={handleAddTask} className="space-y-5">
            <div>
              <label className="block text-[10px] font-bold uppercase text-neutral-400 mb-2">Task Title</label>
              <input
                id="task-title-input"
                type="text"
                required
                placeholder="e.g. Code database schema migrations..."
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                className={`w-full p-3.5 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all ${
                  isDarkMode ? 'bg-neutral-950 border-neutral-850 text-white placeholder-neutral-600 focus:border-indigo-500' : 'bg-neutral-50 border-neutral-200 text-neutral-900 placeholder-neutral-400 focus:border-indigo-500'
                }`}
              />
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-neutral-400 mb-2">Estimated Somatic Energy Required</label>
              <div className="grid grid-cols-3 gap-2">
                {(['Low', 'Medium', 'High'] as const).map((level) => (
                  <button
                    id={`btn-energy-${level}`}
                    key={level}
                    type="button"
                    onClick={() => setEnergyReq(level)}
                    className={`py-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      energyReq === level
                        ? 'bg-cyan-500 text-white border-cyan-500 shadow-md'
                        : isDarkMode
                        ? 'bg-neutral-950 border-neutral-800 text-neutral-300 hover:bg-neutral-900'
                        : 'bg-neutral-50 border-neutral-200 text-neutral-700 hover:bg-neutral-100'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase text-neutral-400 mb-2">Recommended Cognitive State</label>
              <select
                id="task-vibe-select"
                value={vibeReq}
                onChange={(e) => setVibeReq(e.target.value as EmotionalState)}
                className={`w-full p-3 rounded-xl border text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all ${
                  isDarkMode ? 'bg-neutral-950 border-neutral-850 text-white focus:border-indigo-500' : 'bg-neutral-50 border-neutral-200 text-neutral-900 focus:border-indigo-500'
                }`}
              >
                {(['Focused', 'Calm', 'Energetic', 'Tired', 'Stressed'] as EmotionalState[]).map((state) => (
                  <option key={state} value={state}>{state}</option>
                ))}
              </select>
            </div>

            <button
              id="add-task-btn"
              type="submit"
              className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-lg shadow-indigo-600/15 hover:shadow-indigo-600/30 transition-all cursor-pointer"
            >
              Add Somatic Task Priority
            </button>
          </form>
        </div>

        {/* Real-Time Bio-Compatibility Card */}
        <div className={`p-6 rounded-3xl border ${isDarkMode ? 'bg-neutral-900/40 border-neutral-800' : 'bg-white border-neutral-200'}`}>
          <div className="flex items-center gap-2 mb-3">
            <Target className="w-5 h-5 text-indigo-500" />
            <h3 className="text-xs font-bold uppercase text-neutral-400 tracking-wider">Bio-Alignment Guide</h3>
          </div>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Your body clock indicates a current state of <span className="font-bold text-indigo-400">{currentEmotion}</span> with stamina level <span className="font-bold text-cyan-400">{currentPhysical}/10</span>.
          </p>
          <div className="mt-4 p-3.5 rounded-xl bg-indigo-500/5 border border-indigo-500/10 text-xs leading-relaxed text-indigo-400">
            <strong>Optimal alignment strategy:</strong> Prioritize items labeled with <strong>{currentEmotion}</strong> vibes requiring {currentPhysical >= 7 ? 'High' : currentPhysical >= 4 ? 'Medium' : 'Low'} somatic energy thresholds.
          </div>
        </div>
      </div>

      {/* Task List Column (Right / Col-Span-8) */}
      <div className="lg:col-span-8 space-y-6">
        
        {/* Filters and Title bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ListTodo className="w-5 h-5 text-indigo-500" />
            <h3 className="font-display font-bold text-lg">Your Somatic Task Backlog</h3>
          </div>

          <div className="flex gap-2 p-1.5 rounded-xl bg-neutral-900/5 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-900">
            {(['all', 'pending', 'completed'] as const).map((f) => (
              <button
                id={`task-filter-${f}`}
                key={f}
                onClick={() => setFilter(f)}
                className={`py-1.5 px-4 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer ${
                  filter === f
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : isDarkMode
                    ? 'text-neutral-400 hover:text-white'
                    : 'text-neutral-600 hover:text-neutral-900'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Task cards list */}
        {filteredTasks.length === 0 ? (
          <div className={`p-12 text-center rounded-3xl border border-dashed ${isDarkMode ? 'border-neutral-800 text-neutral-500' : 'border-neutral-300 text-neutral-400'}`}>
            <CalendarDays className="w-8 h-8 mx-auto mb-3 opacity-60" />
            <p className="text-sm font-semibold">No tasks match your selection criteria.</p>
            <p className="text-xs mt-1 text-neutral-500">Configure and add tasks to fill your bio-dynamic backlog.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredTasks.map((task) => {
              const alignment = getBiologicalAlignmentScore(task);
              return (
                <div 
                  key={task.id}
                  className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-300 ${
                    task.completed 
                      ? 'opacity-60 bg-neutral-950/20 border-neutral-900/40' 
                      : isDarkMode 
                      ? 'bg-neutral-900/30 border-neutral-800/80 hover:border-indigo-500/20' 
                      : 'bg-white border-neutral-200 hover:border-indigo-500/20'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <button
                      id={`toggle-task-${task.id}`}
                      onClick={() => handleToggleComplete(task.id)}
                      className="mt-0.5 cursor-pointer text-indigo-500 hover:text-indigo-600 transition-colors"
                    >
                      <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                        task.completed 
                          ? 'bg-indigo-600 border-indigo-600 text-white' 
                          : isDarkMode 
                          ? 'border-neutral-800 hover:border-indigo-500' 
                          : 'border-neutral-300 hover:border-indigo-500'
                      }`}>
                        {task.completed && <CheckCircle2 className="w-4 h-4" />}
                      </div>
                    </button>

                    <div>
                      <h4 className={`text-sm font-bold ${task.completed ? 'line-through text-neutral-500' : ''}`}>
                        {task.title}
                      </h4>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                          task.energyRequired === 'Low' ? 'bg-emerald-500/15 text-emerald-400' :
                          task.energyRequired === 'Medium' ? 'bg-amber-500/15 text-amber-400' :
                          'bg-rose-500/15 text-rose-400'
                        }`}>
                          Soma: {task.energyRequired}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-400">
                          Mood: {task.vibeRequired}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Alignment index rating */}
                  <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 border-neutral-800/10 dark:border-neutral-900 pt-3 sm:pt-0">
                    {!task.completed && (
                      <div className="text-right">
                        <span className="text-[10px] text-neutral-500 uppercase font-bold block">Bio Alignment</span>
                        <span className={`text-xs font-mono font-black ${
                          alignment >= 80 ? 'text-emerald-500' :
                          alignment >= 60 ? 'text-amber-500' : 'text-rose-500'
                        }`}>
                          {alignment}% COMPATIBLE
                        </span>
                      </div>
                    )}

                    <button
                      id={`delete-task-${task.id}`}
                      onClick={() => handleDeleteTask(task.id)}
                      className="p-2 rounded-xl text-neutral-500 hover:text-rose-500 hover:bg-rose-500/5 transition-all cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
