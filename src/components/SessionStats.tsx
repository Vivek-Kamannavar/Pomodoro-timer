import React from 'react';
import { Flame, Clock, Award } from 'lucide-react';
import { SessionData } from '../types';
import { DailyHistoryEntry, getTodayKey } from '../utils/analytics';

interface SessionStatsProps {
  sessionData: SessionData;
  currentStreak: number;
  history: DailyHistoryEntry[];
}

export const SessionStats: React.FC<SessionStatsProps> = ({ sessionData, currentStreak, history }) => {
  const todayKey = getTodayKey();
  const todayEntry = history.find((entry) => entry.date === todayKey);

  const recentDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (6 - index));
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const entry = history.find((item) => item.date === key);
    return {
      key,
      label: date.toLocaleDateString('en', { weekday: 'short' }),
      value: entry?.completedPomodoros ?? 0,
    };
  });

  return (
    <div id="session-stats-container" className="w-full max-w-md mx-auto flex flex-col gap-3 my-2">
      <div className="grid grid-cols-3 gap-3">
      {/* Completed Sessions */}
      <div className="bg-white/80 dark:bg-stone-800/80 backdrop-blur-sm p-3 rounded-2xl border border-stone-200/80 dark:border-stone-700/80 flex flex-col items-center justify-center text-center">
        <div className="flex items-center gap-1 text-rose-500 mb-1">
          <Award className="w-4 h-4" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
            Sessions
          </span>
        </div>
        <div className="text-xl font-bold text-stone-900 dark:text-stone-100 font-mono">
          {sessionData.completedPomodoros}
          <span className="text-xs text-stone-400 font-sans font-normal">/{sessionData.dailyGoal}</span>
        </div>
      </div>

      {/* Total Focus Time */}
      <div className="bg-white/80 dark:bg-stone-800/80 backdrop-blur-sm p-3 rounded-2xl border border-stone-200/80 dark:border-stone-700/80 flex flex-col items-center justify-center text-center">
        <div className="flex items-center gap-1 text-amber-500 mb-1">
          <Clock className="w-4 h-4" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
            Focus Time
          </span>
        </div>
        <div className="text-xl font-bold text-stone-900 dark:text-stone-100 font-mono">
          {sessionData.totalFocusMinutes}
          <span className="text-xs text-stone-400 font-sans font-normal">m</span>
        </div>
      </div>

      {/* Current Streak */}
      <div className="bg-white/80 dark:bg-stone-800/80 backdrop-blur-sm p-3 rounded-2xl border border-stone-200/80 dark:border-stone-700/80 flex flex-col items-center justify-center text-center">
        <div className="flex items-center gap-1 text-orange-500 mb-1">
          <Flame className="w-4 h-4 fill-orange-500/20" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
            Streak
          </span>
        </div>
        <div className="text-xl font-bold text-stone-900 dark:text-stone-100 font-mono">
          {currentStreak}
        </div>
      </div>
      </div>

      <div className="rounded-2xl border border-stone-200/80 bg-white/80 p-3 shadow-sm dark:border-stone-700/80 dark:bg-stone-800/80">
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
          <span>Today's progress</span>
          <span>{todayEntry?.completedPomodoros ?? 0} sessions • {todayEntry?.focusMinutes ?? 0}m</span>
        </div>

        <div className="mt-3 flex items-end gap-1.5">
          {recentDays.map((day) => (
            <div key={day.key} className="flex flex-1 flex-col items-center gap-1">
              <div className="flex h-14 w-full items-end rounded-full bg-stone-200/70 p-1 dark:bg-stone-700/70">
                <div
                  className={`w-full rounded-full ${day.value > 0 ? 'bg-rose-500' : 'bg-stone-300 dark:bg-stone-600'}`}
                  style={{ height: `${Math.max(12, day.value * 18)}px` }}
                />
              </div>
              <span className="text-[10px] font-medium text-stone-500 dark:text-stone-400">{day.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
