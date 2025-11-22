'use client';
import React, { useState, useEffect } from 'react';
import {
  Plus,
  Trash2,
  ShieldAlert,
  Coins,
  CheckCircle2,
  Lock,
} from 'lucide-react';

// --- TYPES ---
type Task = {
  id: string;
  title: string;
  completed: boolean;
  isHabit: boolean;
};

export default function FocusFlow() {
  // --- STATE ---
  const [tasks, setTasks] = useState<Task[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [wallet, setWallet] = useState(0);
  const [monkMode, setMonkMode] = useState(false);
  const [isClient, setIsClient] = useState(false); // Fix hydration issues

  // --- INITIAL LOAD (Simulate Database) ---
  useEffect(() => {
    setIsClient(true);
    const savedTasks = localStorage.getItem('focus-tasks');
    const savedWallet = localStorage.getItem('focus-wallet');

    if (savedTasks) setTasks(JSON.parse(savedTasks));
    if (savedWallet) setWallet(parseInt(savedWallet));
  }, []);

  // --- SAVE TO "DB" ---
  useEffect(() => {
    if (isClient) {
      localStorage.setItem('focus-tasks', JSON.stringify(tasks));
      localStorage.setItem('focus-wallet', wallet.toString());
    }
  }, [tasks, wallet, isClient]);

  // --- ACTIONS ---
  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const newTask: Task = {
      id: Date.now().toString(),
      title: inputValue,
      completed: false,
      isHabit: false, // Default to task for now
    };

    setTasks([newTask, ...tasks]);
    setInputValue('');
  };

  const toggleTask = (id: string) => {
    setTasks(
      tasks.map((t) => {
        if (t.id === id) {
          // Incentive Logic
          const isFinishing = !t.completed;
          if (isFinishing) {
            setWallet((prev) => prev + 10); // Reward
          } else {
            setWallet((prev) => Math.max(0, prev - 10)); // Penalty for undoing
          }
          return { ...t, completed: !t.completed };
        }
        return t;
      })
    );
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter((t) => t.id !== id));
  };

  const enterMonkMode = () => {
    if (
      confirm(
        'Starting Monk Mode will lock your UI. 50 Token Penalty to exit early.'
      )
    ) {
      setMonkMode(true);
    }
  };

  const exitMonkMode = () => {
    if (confirm('Give up? You will lose 50 Tokens.')) {
      setWallet((prev) => Math.max(0, prev - 50));
      setMonkMode(false);
    }
  };

  if (!isClient) return null; // Prevent hydration mismatch

  // --- MONK MODE SCREEN ---
  if (monkMode) {
    return (
      <div className="fixed inset-0 bg-black text-white flex flex-col items-center justify-center z-50">
        <ShieldAlert size={80} className="text-red-500 mb-6 animate-pulse" />
        <h1 className="text-4xl font-bold tracking-[0.2em] mb-2">LOCKED IN</h1>
        <p className="text-gray-500 mb-10">Focus on your task. Do not exit.</p>
        <button
          onClick={exitMonkMode}
          className="border border-red-900 text-red-700 px-8 py-3 rounded-md hover:bg-red-950 transition-colors"
        >
          Emergency Exit (-50 Tokens)
        </button>
      </div>
    );
  }

  // --- MAIN APP UI ---
  return (
    <div className="min-h-screen bg-white text-[#37352F] max-w-md mx-auto border-x border-gray-100 shadow-2xl flex flex-col">
      {/* Header */}
      <header className="p-6 border-b border-gray-100 sticky top-0 bg-white/90 backdrop-blur z-10">
        <div className="flex justify-between items-center mb-1">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <CheckCircle2 className="text-blue-500" size={20} />
            FocusFlow
          </h1>
          <div className="flex items-center gap-2 bg-[#F7F7F5] px-3 py-1 rounded-full text-sm font-medium">
            <Coins size={14} className="text-yellow-600" />
            <span>{wallet}</span>
          </div>
        </div>
        <div className="text-xs text-gray-400">Build habits, earn freedom.</div>
      </header>

      {/* Task Input */}
      <div className="p-6 pb-0">
        <form
          onSubmit={addTask}
          className="group flex items-center gap-3 mb-6 opacity-70 hover:opacity-100 transition-all"
        >
          <div className="w-5 h-5 flex items-center justify-center rounded bg-gray-100 text-gray-400">
            <Plus size={14} />
          </div>
          <input
            autoFocus
            type="text"
            placeholder="Type a task and hit Enter..."
            className="flex-1 outline-none text-[#37352F] placeholder:text-gray-300 bg-transparent"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
        </form>

        {/* Task List */}
        <div className="space-y-0.5">
          {tasks.length === 0 && (
            <div className="text-center py-12 text-gray-300 text-sm">
              Your mind is clear. Add a task to begin.
            </div>
          )}

          {tasks.map((task) => (
            <div
              key={task.id}
              className="group relative flex items-start gap-3 py-2 px-2 hover:bg-[#F7F7F5] rounded-md transition-colors"
            >
              <input
                type="checkbox"
                className="notion-checkbox mt-0.5"
                checked={task.completed}
                onChange={() => toggleTask(task.id)}
              />
              <span
                className={`flex-1 text-[15px] ${
                  task.completed ? 'line-through text-gray-300' : ''
                }`}
              >
                {task.title}
              </span>

              {/* Delete Button (Visible on Hover) */}
              <button
                onClick={() => deleteTask(task.id)}
                className="opacity-0 group-hover:opacity-100 p-1 text-gray-300 hover:text-red-400 transition-all"
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Bottom Controls */}
      <div className="p-6 bg-gradient-to-t from-white via-white to-transparent">
        <button
          onClick={enterMonkMode}
          className="w-full bg-[#37352F] text-white h-12 rounded-lg shadow-lg hover:shadow-xl active:scale-95 transition-all flex items-center justify-center gap-2 font-medium"
        >
          <Lock size={16} />
          Enter Monk Mode
        </button>
      </div>
    </div>
  );
}
