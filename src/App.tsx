/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { Settings, Moon, Sun, Volume2, VolumeX, RefreshCw, Trophy, BellRing } from 'lucide-react';
import { TimerMode, TimerSettings, SessionData, TaskItem } from './types';
import { playNotificationSound } from './utils/audio';
import { TimerDisplay } from './components/TimerDisplay';
import { TimerControls } from './components/TimerControls';
import { TaskFocus } from './components/TaskFocus';
import { SessionStats } from './components/SessionStats';
import { SettingsModal } from './components/SettingsModal';
import { DailyHistoryEntry, getTodayKey, upsertDailyHistoryEntry } from './utils/analytics';

const DEFAULT_SETTINGS: TimerSettings = {
  pomodoro: 25,
  shortBreak: 5,
  longBreak: 15,
  autoStartBreaks: false,
  autoStartPomodoros: false,
  longBreakInterval: 4,
  soundEnabled: true,
  volume: 0.8,
  soundType: 'chime',
};

const DEFAULT_SESSION: SessionData = {
  completedPomodoros: 0,
  totalFocusMinutes: 0,
  dailyGoal: 8,
};

export default function App() {
  // Load settings from localStorage or defaults
  const [settings, setSettings] = useState<TimerSettings>(() => {
    try {
      const saved = localStorage.getItem('pomodoro_settings');
      return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });

  // Mode and Timer State
  const [mode, setMode] = useState<TimerMode>('pomodoro');
  const [secondsLeft, setSecondsLeft] = useState<number>(settings.pomodoro * 60);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  // Session Statistics
  const [sessionData, setSessionData] = useState<SessionData>(() => {
    try {
      const saved = localStorage.getItem('pomodoro_session');
      return saved ? { ...DEFAULT_SESSION, ...JSON.parse(saved) } : DEFAULT_SESSION;
    } catch {
      return DEFAULT_SESSION;
    }
  });

  const [dailyHistory, setDailyHistory] = useState<DailyHistoryEntry[]>(() => {
    try {
      const saved = localStorage.getItem('pomodoro_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [streak, setStreak] = useState<number>(0);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Dark Mode Theme State
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Tasks State
  const [tasks, setTasks] = useState<TaskItem[]>(() => {
    try {
      const saved = localStorage.getItem('pomodoro_tasks');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Sync settings to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('pomodoro_settings', JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save settings:', e);
    }
  }, [settings]);

  // Sync session data to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('pomodoro_session', JSON.stringify(sessionData));
    } catch (e) {
      console.error('Failed to save session:', e);
    }
  }, [sessionData]);

  // Sync tasks to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('pomodoro_tasks', JSON.stringify(tasks));
    } catch (e) {
      console.error('Failed to save tasks:', e);
    }
  }, [tasks]);

  // Sync daily history to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('pomodoro_history', JSON.stringify(dailyHistory));
    } catch (e) {
      console.error('Failed to save history:', e);
    }
  }, [dailyHistory]);

  // Handle mode duration changes
  const getDurationForMode = (m: TimerMode, currentSettings: TimerSettings = settings) => {
    switch (m) {
      case 'pomodoro':
        return currentSettings.pomodoro * 60;
      case 'shortBreak':
        return currentSettings.shortBreak * 60;
      case 'longBreak':
        return currentSettings.longBreak * 60;
    }
  };

  // Switch Mode
  const handleModeSelect = (newMode: TimerMode) => {
    setIsRunning(false);
    setMode(newMode);
    setSecondsLeft(getDurationForMode(newMode));
  };

  // Reset current timer back to mode start duration
  const handleReset = () => {
    setIsRunning(false);
    setSecondsLeft(getDurationForMode(mode));
  };

  // Skip current timer
  const handleSkip = () => {
    setIsRunning(false);
    if (mode === 'pomodoro') {
      handleModeSelect('shortBreak');
    } else {
      handleModeSelect('pomodoro');
    }
  };

  // Sound test helper
  const handleTestSound = () => {
    playNotificationSound(settings.soundType, settings.volume);
  };

  // Trigger Toast Banner Notification
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 5000);
  };

  // Handle completion when secondsLeft hits 0
  const handleTimerCompletion = () => {
    // 1. Play Notification Audio
    if (settings.soundEnabled) {
      playNotificationSound(settings.soundType, settings.volume);
    }

    if (mode === 'pomodoro') {
      const pomodoroMinutes = settings.pomodoro;

      // Update session statistics
      const newCompletedCount = sessionData.completedPomodoros + 1;
      setSessionData((prev) => ({
        ...prev,
        completedPomodoros: newCompletedCount,
        totalFocusMinutes: prev.totalFocusMinutes + pomodoroMinutes,
      }));

      setDailyHistory((prev) =>
        upsertDailyHistoryEntry(prev, getTodayKey(), 1, pomodoroMinutes)
      );

      setStreak((prev) => prev + 1);

      // Update active task count
      if (activeTaskId) {
        setTasks((prev) =>
          prev.map((t) =>
            t.id === activeTaskId
              ? { ...t, completedPomodoros: t.completedPomodoros + 1 }
              : t
          )
        );
      }

      showToast('🎉 Pomodoro Session Finished! Take a well-deserved break.');

      // Determine next mode
      const isLongBreak = newCompletedCount % settings.longBreakInterval === 0;
      const nextMode: TimerMode = isLongBreak ? 'longBreak' : 'shortBreak';

      setMode(nextMode);
      setSecondsLeft(getDurationForMode(nextMode));
      setIsRunning(settings.autoStartBreaks);
    } else {
      showToast('⚡ Break finished! Time to get back in the flow.');
      setMode('pomodoro');
      setSecondsLeft(getDurationForMode('pomodoro'));
      setIsRunning(settings.autoStartPomodoros);
    }
  };

  // Timer Tick Interval Effect
  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setSecondsLeft((prev) => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            handleTimerCompletion();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning, mode, settings, activeTaskId, sessionData]);

  // Update Page Document Title with Live Countdown
  useEffect(() => {
    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;
    const timeStr = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    let label = 'Pomodoro';
    if (mode === 'shortBreak') label = 'Short Break';
    if (mode === 'longBreak') label = 'Long Break';

    document.title = `${timeStr} - ${label} | Pomodoro Timer`;

    return () => {
      document.title = 'Pomodoro Timer';
    };
  }, [secondsLeft, mode]);

  // Global Keyboard Shortcuts (Space bar to toggle Start/Pause, R to reset)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing inside an input or textarea
      if (
        document.activeElement?.tagName === 'INPUT' ||
        document.activeElement?.tagName === 'TEXTAREA'
      ) {
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        setIsRunning((prev) => !prev);
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        handleReset();
      } else if (e.code === 'KeyS') {
        e.preventDefault();
        handleSkip();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mode, settings]);

  // Task actions
  const handleAddTask = (title: string, estimatedPomodoros: number) => {
    const newTask: TaskItem = {
      id: Date.now().toString(),
      title,
      completed: false,
      estimatedPomodoros,
      completedPomodoros: 0,
    };
    setTasks((prev) => [...prev, newTask]);
    if (!activeTaskId) {
      setActiveTaskId(newTask.id);
    }
  };

  const handleToggleTaskComplete = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (activeTaskId === id) {
      setActiveTaskId(null);
    }
  };

  const activeTask = tasks.find((t) => t.id === activeTaskId);

  const getBackgroundTheme = () => {
    switch (mode) {
      case 'pomodoro':
        return 'bg-gradient-to-b from-rose-50/60 via-stone-50 to-amber-50/30 dark:from-stone-950 dark:via-rose-950/20 dark:to-stone-950';
      case 'shortBreak':
        return 'bg-gradient-to-b from-emerald-50/60 via-stone-50 to-teal-50/30 dark:from-stone-950 dark:via-emerald-950/20 dark:to-stone-950';
      case 'longBreak':
        return 'bg-gradient-to-b from-sky-50/60 via-stone-50 to-indigo-50/30 dark:from-stone-950 dark:via-sky-950/20 dark:to-stone-950';
    }
  };

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div
        className={`min-h-screen text-stone-900 dark:text-stone-100 transition-colors duration-700 flex flex-col font-sans ${getBackgroundTheme()}`}
      >
        {/* Top Header Navbar */}
        <header className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between border-b border-stone-200/50 dark:border-stone-800/50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-500 text-white flex items-center justify-center font-bold text-lg shadow-sm shadow-rose-500/30">
              ⏱
            </div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
              Pomodoro Timer
            </h1>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick Mute Toggle */}
            <button
              id="header-sound-btn"
              onClick={() =>
                setSettings((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
              }
              title={settings.soundEnabled ? 'Mute Sounds' : 'Unmute Sounds'}
              className="p-2 rounded-xl text-stone-600 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors"
            >
              {settings.soundEnabled ? (
                <Volume2 className="w-5 h-5 text-emerald-500" />
              ) : (
                <VolumeX className="w-5 h-5 text-stone-400" />
              )}
            </button>

            {/* Dark Mode Toggle */}
            <button
              id="theme-toggle-btn"
              onClick={() => setIsDarkMode(!isDarkMode)}
              title="Toggle Light/Dark Theme"
              className="p-2 rounded-xl text-stone-600 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors"
            >
              {isDarkMode ? (
                <Sun className="w-5 h-5 text-amber-400" />
              ) : (
                <Moon className="w-5 h-5 text-stone-600" />
              )}
            </button>

            {/* Settings Modal Open Button */}
            <button
              id="open-settings-modal-btn"
              onClick={() => setIsSettingsOpen(true)}
              className="p-2 rounded-xl text-stone-600 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800 transition-colors flex items-center gap-1 text-xs font-semibold"
            >
              <Settings className="w-5 h-5" />
              <span className="hidden sm:inline">Settings</span>
            </button>
          </div>
        </header>

        {/* Floating Completion Toast Notification Banner */}
        {toastMessage && (
          <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 px-4 py-3 bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 rounded-2xl shadow-2xl flex items-center gap-3 animate-bounce border border-stone-700">
            <BellRing className="w-5 h-5 text-amber-400 dark:text-amber-600" />
            <span className="text-sm font-semibold">{toastMessage}</span>
          </div>
        )}

        {/* Main Content Body */}
        <main className="flex-1 w-full max-w-xl mx-auto px-4 py-6 flex flex-col items-center justify-between gap-6">
          {/* Main Timer Ring & Display */}
          <TimerDisplay
            secondsLeft={secondsLeft}
            totalSeconds={getDurationForMode(mode)}
            isRunning={isRunning}
            mode={mode}
            currentTaskTitle={activeTask?.title}
          />

          {/* Controls (Start, Pause, Reset, Mode switch) */}
          <TimerControls
            isRunning={isRunning}
            mode={mode}
            soundEnabled={settings.soundEnabled}
            onToggleStart={() => setIsRunning(!isRunning)}
            onReset={handleReset}
            onSkip={handleSkip}
            onModeSelect={handleModeSelect}
            onToggleSound={() =>
              setSettings((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
            }
            onTestSound={handleTestSound}
          />

          {/* Session Progress Stats */}
          <SessionStats sessionData={sessionData} currentStreak={streak} history={dailyHistory} />

          {/* Active Goal Task Tracker */}
          <TaskFocus
            tasks={tasks}
            activeTaskId={activeTaskId}
            onSelectTask={(id) => setActiveTaskId(id)}
            onAddTask={handleAddTask}
            onToggleTaskComplete={handleToggleTaskComplete}
            onDeleteTask={handleDeleteTask}
          />

          {/* Helpful Shortcuts Legend */}
          <div className="text-center text-[11px] text-stone-400 dark:text-stone-500 pt-2">
            <span className="font-semibold px-1.5 py-0.5 rounded bg-stone-200/50 dark:bg-stone-800">
              [Space]
            </span>{' '}
            Start/Pause &nbsp;•&nbsp;{' '}
            <span className="font-semibold px-1.5 py-0.5 rounded bg-stone-200/50 dark:bg-stone-800">
              [R]
            </span>{' '}
            Reset &nbsp;•&nbsp;{' '}
            <span className="font-semibold px-1.5 py-0.5 rounded bg-stone-200/50 dark:bg-stone-800">
              [S]
            </span>{' '}
            Skip
          </div>
        </main>

        {/* Settings Modal */}
        <SettingsModal
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
          settings={settings}
          onUpdateSettings={(newSettings) => {
            setSettings((prev) => {
              const updated = { ...prev, ...newSettings };
              // If duration of current mode changed, update remaining seconds
              if (
                newSettings.pomodoro &&
                mode === 'pomodoro' &&
                !isRunning
              ) {
                setSecondsLeft(newSettings.pomodoro * 60);
              } else if (
                newSettings.shortBreak &&
                mode === 'shortBreak' &&
                !isRunning
              ) {
                setSecondsLeft(newSettings.shortBreak * 60);
              } else if (
                newSettings.longBreak &&
                mode === 'longBreak' &&
                !isRunning
              ) {
                setSecondsLeft(newSettings.longBreak * 60);
              }
              return updated;
            });
          }}
          onTestSound={handleTestSound}
        />
      </div>
    </div>
  );
}
