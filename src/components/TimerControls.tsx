import React from 'react';
import { Play, Pause, RotateCcw, SkipForward, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { TimerMode } from '../types';

interface TimerControlsProps {
  isRunning: boolean;
  mode: TimerMode;
  soundEnabled: boolean;
  onToggleStart: () => void;
  onReset: () => void;
  onSkip: () => void;
  onModeSelect: (mode: TimerMode) => void;
  onToggleSound: () => void;
  onTestSound: () => void;
}

export const TimerControls: React.FC<TimerControlsProps> = ({
  isRunning,
  mode,
  soundEnabled,
  onToggleStart,
  onReset,
  onSkip,
  onModeSelect,
  onToggleSound,
  onTestSound,
}) => {
  const getModeColor = (m: TimerMode) => {
    if (mode !== m) {
      return 'text-stone-600 hover:text-stone-900 dark:text-stone-400 dark:hover:text-stone-100 hover:bg-stone-200/50 dark:hover:bg-stone-800/50';
    }
    switch (m) {
      case 'pomodoro':
        return 'bg-rose-500 text-white shadow-md shadow-rose-500/20';
      case 'shortBreak':
        return 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20';
      case 'longBreak':
        return 'bg-sky-500 text-white shadow-md shadow-sky-500/20';
    }
  };

  const getPrimaryBtnColor = () => {
    switch (mode) {
      case 'pomodoro':
        return 'bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white shadow-lg shadow-rose-600/30 ring-rose-500/20';
      case 'shortBreak':
        return 'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white shadow-lg shadow-emerald-600/30 ring-emerald-500/20';
      case 'longBreak':
        return 'bg-sky-600 hover:bg-sky-700 active:bg-sky-800 text-white shadow-lg shadow-sky-600/30 ring-sky-500/20';
    }
  };

  return (
    <div id="timer-controls-wrapper" className="flex flex-col items-center gap-6 w-full max-w-md mx-auto">
      {/* Mode Navigation Tabs */}
      <div id="mode-navigation-tabs" className="flex items-center gap-1 p-1.5 bg-stone-200/80 dark:bg-stone-800/80 backdrop-blur-md rounded-2xl border border-stone-300/40 dark:border-stone-700/40 w-full justify-between sm:justify-center">
        <button
          id="mode-btn-pomodoro"
          onClick={() => onModeSelect('pomodoro')}
          className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${getModeColor(
            'pomodoro'
          )}`}
        >
          Pomodoro (25m)
        </button>
        <button
          id="mode-btn-short-break"
          onClick={() => onModeSelect('shortBreak')}
          className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${getModeColor(
            'shortBreak'
          )}`}
        >
          Short Break (5m)
        </button>
        <button
          id="mode-btn-long-break"
          onClick={() => onModeSelect('longBreak')}
          className={`flex-1 sm:flex-initial px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 ${getModeColor(
            'longBreak'
          )}`}
        >
          Long Break (15m)
        </button>
      </div>

      {/* Main Action Control Buttons */}
      <div id="main-timer-action-buttons" className="flex items-center justify-center gap-4 w-full">
        {/* Restart / Reset Button */}
        <button
          id="reset-timer-btn"
          onClick={onReset}
          title="Restart Timer"
          className="p-3.5 rounded-2xl text-stone-600 dark:text-stone-300 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800/80 dark:hover:bg-stone-700/80 border border-stone-200 dark:border-stone-700 transition-all duration-200 active:scale-95 focus:outline-none focus:ring-2 focus:ring-stone-400"
        >
          <RotateCcw className="w-5 h-5" />
        </button>

        {/* Primary Start / Pause Toggle Button */}
        <button
          id="start-pause-timer-btn"
          onClick={onToggleStart}
          className={`px-8 py-4 rounded-2xl font-bold text-lg tracking-wide flex items-center gap-3 transition-all duration-200 active:scale-95 focus:outline-none focus:ring-4 ${getPrimaryBtnColor()}`}
        >
          {isRunning ? (
            <>
              <Pause className="w-6 h-6 fill-current" />
              <span>PAUSE</span>
            </>
          ) : (
            <>
              <Play className="w-6 h-6 fill-current ml-0.5" />
              <span>START</span>
            </>
          )}
        </button>

        {/* Skip to Next Session Button */}
        <button
          id="skip-timer-btn"
          onClick={onSkip}
          title="Skip to Next"
          className="p-3.5 rounded-2xl text-stone-600 dark:text-stone-300 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800/80 dark:hover:bg-stone-700/80 border border-stone-200 dark:border-stone-700 transition-all duration-200 active:scale-95 focus:outline-none focus:ring-2 focus:ring-stone-400"
        >
          <SkipForward className="w-5 h-5" />
        </button>
      </div>

      {/* Sound Quick Controls */}
      <div className="flex items-center gap-3 text-xs text-stone-500 dark:text-stone-400 pt-1">
        <button
          id="toggle-sound-mute-btn"
          onClick={onToggleSound}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-stone-200/50 dark:hover:bg-stone-800/50 transition-colors"
        >
          {soundEnabled ? (
            <>
              <Volume2 className="w-4 h-4 text-emerald-500" />
              <span>Sound On</span>
            </>
          ) : (
            <>
              <VolumeX className="w-4 h-4 text-stone-400" />
              <span>Sound Muted</span>
            </>
          )}
        </button>

        <span className="text-stone-300 dark:text-stone-700">•</span>

        <button
          id="test-sound-chime-btn"
          onClick={onTestSound}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg hover:bg-stone-200/50 dark:hover:bg-stone-800/50 transition-colors hover:text-stone-800 dark:hover:text-stone-200"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          <span>Test Sound</span>
        </button>
      </div>
    </div>
  );
};
