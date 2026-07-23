import React from 'react';
import { motion } from 'motion/react';
import { TimerMode } from '../types';

interface TimerDisplayProps {
  secondsLeft: number;
  totalSeconds: number;
  isRunning: boolean;
  mode: TimerMode;
  currentTaskTitle?: string;
}

export const TimerDisplay: React.FC<TimerDisplayProps> = ({
  secondsLeft,
  totalSeconds,
  isRunning,
  mode,
  currentTaskTitle,
}) => {
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  // Calculate circular SVG progress
  const radius = 130;
  const circumference = 2 * Math.PI * radius;
  const progressRatio = totalSeconds > 0 ? secondsLeft / totalSeconds : 0;
  const strokeDashoffset = circumference * (1 - progressRatio);

  const getThemeColor = () => {
    switch (mode) {
      case 'pomodoro':
        return {
          stroke: 'stroke-rose-500 dark:stroke-rose-400',
          bgGlow: 'bg-rose-500/10 dark:bg-rose-500/20',
          textAccent: 'text-rose-600 dark:text-rose-400',
          badge: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300 border-rose-200 dark:border-rose-800/50',
        };
      case 'shortBreak':
        return {
          stroke: 'stroke-emerald-500 dark:stroke-emerald-400',
          bgGlow: 'bg-emerald-500/10 dark:bg-emerald-500/20',
          textAccent: 'text-emerald-600 dark:text-emerald-400',
          badge: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800/50',
        };
      case 'longBreak':
        return {
          stroke: 'stroke-sky-500 dark:stroke-sky-400',
          bgGlow: 'bg-sky-500/10 dark:bg-sky-500/20',
          textAccent: 'text-sky-600 dark:text-sky-400',
          badge: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300 border-sky-200 dark:border-sky-800/50',
        };
    }
  };

  const theme = getThemeColor();

  const getModeTitle = () => {
    switch (mode) {
      case 'pomodoro':
        return 'Focus Session';
      case 'shortBreak':
        return 'Short Break';
      case 'longBreak':
        return 'Long Break';
    }
  };

  return (
    <div id="timer-display-container" className="relative flex flex-col items-center justify-center my-4 sm:my-8">
      {/* Background Soft Ambient Glow */}
      <div
        className={`absolute inset-0 rounded-full blur-3xl transition-all duration-700 pointer-events-none ${
          isRunning ? 'scale-110 opacity-100' : 'scale-90 opacity-40'
        } ${theme.bgGlow}`}
      />

      {/* SVG Ring & Countdown Frame */}
      <div className="relative w-72 h-72 sm:w-88 sm:h-88 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90 drop-shadow-sm" viewBox="0 0 300 300">
          {/* Track background */}
          <circle
            cx="150"
            cy="150"
            r={radius}
            className="stroke-stone-200/70 dark:stroke-stone-800/80"
            strokeWidth="10"
            fill="transparent"
          />
          {/* Dynamic Progress indicator */}
          <motion.circle
            cx="150"
            cy="150"
            r={radius}
            className={`${theme.stroke} transition-colors duration-500`}
            strokeWidth="12"
            strokeLinecap="round"
            fill="transparent"
            strokeDasharray={circumference}
            animate={{ strokeDashoffset }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </svg>

        {/* Center Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
          {/* Mode Pill Badge */}
          <span
            className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase border mb-2 ${theme.badge}`}
          >
            {getModeTitle()}
          </span>

          {/* Large Countdown Display */}
          <motion.div
            id="large-countdown-display"
            key={formattedTime}
            initial={{ scale: 0.98, opacity: 0.9 }}
            animate={{ scale: 1, opacity: 1 }}
            className="font-mono text-6xl sm:text-7xl font-bold tracking-tight text-stone-900 dark:text-stone-100 select-none tabular-nums"
          >
            {formattedTime}
          </motion.div>

          {/* Current Task or Subtitle */}
          {currentTaskTitle ? (
            <p className="mt-2 text-sm font-medium text-stone-600 dark:text-stone-300 max-w-[200px] truncate">
              🎯 {currentTaskTitle}
            </p>
          ) : (
            <p className="mt-2 text-xs font-medium text-stone-400 dark:text-stone-500">
              {isRunning ? 'Stay focused & present' : 'Ready when you are'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
