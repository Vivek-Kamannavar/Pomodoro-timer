import React, { useState } from 'react';
import { Target, CheckCircle2, Plus, Trash2, Sparkles } from 'lucide-react';
import { TaskItem } from '../types';
import { generatePlan } from '../utils/aiPlanning';

interface TaskFocusProps {
  tasks: TaskItem[];
  activeTaskId: string | null;
  onSelectTask: (id: string | null) => void;
  onAddTask: (title: string, estimated: number) => void;
  onToggleTaskComplete: (id: string) => void;
  onDeleteTask: (id: string) => void;
}

export const TaskFocus: React.FC<TaskFocusProps> = ({
  tasks,
  activeTaskId,
  onSelectTask,
  onAddTask,
  onToggleTaskComplete,
  onDeleteTask,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [estimated, setEstimated] = useState(1);
  const [goalPrompt, setGoalPrompt] = useState('');
  const [isPlanning, setIsPlanning] = useState(false);
  const [planMessage, setPlanMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddTask(newTitle.trim(), estimated);
    setNewTitle('');
    setEstimated(1);
    setIsAdding(false);
  };

  const activeTask = tasks.find((t) => t.id === activeTaskId);

  const handlePlanSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalPrompt.trim()) return;

    setIsPlanning(true);
    setPlanMessage('');
    const plan = await generatePlan(goalPrompt.trim());
    plan.forEach((task) => onAddTask(task.title, task.estimatedPomodoros));
    setGoalPrompt('');
    setIsPlanning(false);
    setPlanMessage(`Added ${plan.length} planned step${plan.length === 1 ? '' : 's'} to your focus list.`);
  };

  return (
    <div id="task-focus-section" className="w-full max-w-md mx-auto bg-stone-100/70 dark:bg-stone-900/60 backdrop-blur-md rounded-2xl p-4 sm:p-5 border border-stone-200/80 dark:border-stone-800/80">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-stone-800 dark:text-stone-200 font-semibold text-sm">
          <Target className="w-4 h-4 text-rose-500" />
          <span>Active Focus Goal</span>
        </div>
        <button
          id="add-task-btn"
          onClick={() => setIsAdding(!isAdding)}
          className="text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline flex items-center gap-1"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{isAdding ? 'Cancel' : 'New Task'}</span>
        </button>
      </div>

      {/* AI Planning Assistant */}
      <form onSubmit={handlePlanSubmit} className="mb-4 rounded-xl border border-rose-200/70 bg-white/90 p-3 shadow-sm dark:border-rose-900/40 dark:bg-stone-800/80">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-stone-600 dark:text-stone-300">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>AI focus plan</span>
        </div>

        <textarea
          value={goalPrompt}
          onChange={(e) => setGoalPrompt(e.target.value)}
          placeholder="Describe your goal, like 'study for a React interview'"
          className="mt-2 min-h-20 w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-900 outline-none focus:border-rose-400 dark:border-stone-700 dark:bg-stone-700/70 dark:text-stone-100"
        />

        <div className="mt-2 flex items-center justify-between gap-2">
          <span className="text-[11px] text-stone-500 dark:text-stone-400">
            {planMessage || 'Generate a simple Pomodoro plan from your goal.'}
          </span>
          <button
            type="submit"
            disabled={isPlanning || !goalPrompt.trim()}
            className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition-opacity disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isPlanning ? 'Planning…' : 'Generate'}
          </button>
        </div>
      </form>

      {/* Add Task Form */}
      {isAdding && (
        <form onSubmit={handleSubmit} className="mb-4 p-3 bg-white dark:bg-stone-800 rounded-xl border border-stone-200 dark:border-stone-700 flex flex-col gap-2">
          <input
            type="text"
            placeholder="What are you focusing on?"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="w-full text-sm bg-transparent border-none focus:outline-none text-stone-900 dark:text-stone-100 placeholder-stone-400"
            autoFocus
          />
          <div className="flex items-center justify-between pt-2 border-t border-stone-100 dark:border-stone-700/60 text-xs">
            <div className="flex items-center gap-2 text-stone-500 dark:text-stone-400">
              <span>Est. Pomodoros:</span>
              <input
                type="number"
                min="1"
                max="10"
                value={estimated}
                onChange={(e) => setEstimated(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-12 px-1.5 py-0.5 rounded bg-stone-100 dark:bg-stone-700 text-stone-900 dark:text-stone-100 border border-stone-200 dark:border-stone-600 text-center"
              />
            </div>
            <button
              type="submit"
              className="px-3 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-medium text-xs transition-colors"
            >
              Save Goal
            </button>
          </div>
        </form>
      )}

      {/* Active Selected Task Display */}
      {tasks.length === 0 ? (
        <p className="text-xs text-stone-400 dark:text-stone-500 italic text-center py-2">
          No tasks added yet. Click &quot;New Task&quot; to track your specific focus session!
        </p>
      ) : (
        <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1">
          {tasks.map((task) => {
            const isActive = task.id === activeTaskId;
            return (
              <div
                key={task.id}
                onClick={() => onSelectTask(isActive ? null : task.id)}
                className={`flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition-all ${
                  isActive
                    ? 'bg-rose-50/80 dark:bg-rose-950/30 border-rose-300 dark:border-rose-800/80 shadow-sm'
                    : 'bg-white/60 dark:bg-stone-800/40 border-stone-200/60 dark:border-stone-800/60 hover:bg-white dark:hover:bg-stone-800'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleTaskComplete(task.id);
                    }}
                    className="text-stone-400 hover:text-emerald-500 dark:hover:text-emerald-400 transition-colors"
                  >
                    <CheckCircle2
                      className={`w-4 h-4 ${
                        task.completed ? 'text-emerald-500 fill-emerald-100 dark:fill-emerald-950' : ''
                      }`}
                    />
                  </button>
                  <span
                    className={`text-xs font-medium truncate ${
                      task.completed
                        ? 'line-through text-stone-400 dark:text-stone-500'
                        : 'text-stone-800 dark:text-stone-200'
                    }`}
                  >
                    {task.title}
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-stone-200/70 dark:bg-stone-700/70 text-stone-600 dark:text-stone-300 font-mono">
                    {task.completedPomodoros}/{task.estimatedPomodoros} 🍅
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteTask(task.id);
                    }}
                    className="text-stone-400 hover:text-rose-500 p-1 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
