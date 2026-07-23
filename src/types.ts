export type TimerMode = 'pomodoro' | 'shortBreak' | 'longBreak';

export interface TimerSettings {
  pomodoro: number; // in minutes
  shortBreak: number; // in minutes
  longBreak: number; // in minutes
  autoStartBreaks: boolean;
  autoStartPomodoros: boolean;
  longBreakInterval: number; // e.g. every 4 pomodoros
  soundEnabled: boolean;
  volume: number; // 0 to 1
  soundType: 'chime' | 'digital' | 'bell' | 'marimba';
}

export interface SessionData {
  completedPomodoros: number;
  totalFocusMinutes: number;
  dailyGoal: number; // e.g. 8 pomodoros
}

export interface TaskItem {
  id: string;
  title: string;
  completed: boolean;
  estimatedPomodoros: number;
  completedPomodoros: number;
}
