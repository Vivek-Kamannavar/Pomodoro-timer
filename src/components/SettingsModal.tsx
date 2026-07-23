import React from 'react';
import { X, Volume2, Sparkles, Sliders, Bell } from 'lucide-react';
import { TimerSettings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: TimerSettings;
  onUpdateSettings: (newSettings: Partial<TimerSettings>) => void;
  onTestSound: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onUpdateSettings,
  onTestSound,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fadeIn">
      <div
        id="settings-modal-card"
        className="bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-3xl w-full max-w-md p-6 shadow-2xl relative overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-stone-200 dark:border-stone-800">
          <div className="flex items-center gap-2 text-stone-900 dark:text-stone-100 font-bold text-lg">
            <Sliders className="w-5 h-5 text-rose-500" />
            <span>Timer Settings</span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="py-4 space-y-6 max-h-[75vh] overflow-y-auto pr-1">
          {/* Time Durations */}
          <div>
            <label className="text-xs font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wider block mb-3">
              Timer Durations (minutes)
            </label>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <span className="text-xs text-stone-600 dark:text-stone-300 block mb-1">Pomodoro</span>
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={settings.pomodoro}
                  onChange={(e) => onUpdateSettings({ pomodoro: Math.max(1, parseInt(e.target.value) || 1) })}
                  className="w-full px-3 py-2 bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl font-mono text-sm text-center text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div>
                <span className="text-xs text-stone-600 dark:text-stone-300 block mb-1">Short Break</span>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={settings.shortBreak}
                  onChange={(e) => onUpdateSettings({ shortBreak: Math.max(1, parseInt(e.target.value) || 1) })}
                  className="w-full px-3 py-2 bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl font-mono text-sm text-center text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <span className="text-xs text-stone-600 dark:text-stone-300 block mb-1">Long Break</span>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={settings.longBreak}
                  onChange={(e) => onUpdateSettings({ longBreak: Math.max(1, parseInt(e.target.value) || 1) })}
                  className="w-full px-3 py-2 bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 rounded-xl font-mono text-sm text-center text-stone-900 dark:text-stone-100 focus:outline-none focus:ring-2 focus:ring-sky-500"
                />
              </div>
            </div>
          </div>

          {/* Audio Sound Settings */}
          <div>
            <label className="text-xs font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wider block mb-3">
              Sound & Chime
            </label>
            <div className="space-y-3 bg-stone-50 dark:bg-stone-800/50 p-3.5 rounded-2xl border border-stone-200/60 dark:border-stone-700/60">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-stone-800 dark:text-stone-200 flex items-center gap-2">
                  <Bell className="w-4 h-4 text-amber-500" />
                  <span>Notification Sound</span>
                </span>
                <input
                  type="checkbox"
                  checked={settings.soundEnabled}
                  onChange={(e) => onUpdateSettings({ soundEnabled: e.target.checked })}
                  className="w-4 h-4 text-rose-600 rounded border-stone-300 focus:ring-rose-500"
                />
              </div>

              {settings.soundEnabled && (
                <>
                  <div className="flex items-center justify-between pt-2 border-t border-stone-200/50 dark:border-stone-700/50">
                    <span className="text-xs text-stone-600 dark:text-stone-400">Sound Tone:</span>
                    <select
                      value={settings.soundType}
                      onChange={(e) =>
                        onUpdateSettings({
                          soundType: e.target.value as TimerSettings['soundType'],
                        })
                      }
                      className="px-2.5 py-1 bg-white dark:bg-stone-700 border border-stone-300 dark:border-stone-600 rounded-lg text-xs font-medium text-stone-800 dark:text-stone-200"
                    >
                      <option value="chime">Ascending Zen Chime</option>
                      <option value="bell">Meditation Bell</option>
                      <option value="marimba">Marimba Triad</option>
                      <option value="digital">Digital Beep</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-2">
                    <span className="text-xs text-stone-600 dark:text-stone-400 flex items-center gap-1">
                      <Volume2 className="w-3.5 h-3.5" /> Volume
                    </span>
                    <input
                      type="range"
                      min="0.1"
                      max="1"
                      step="0.05"
                      value={settings.volume}
                      onChange={(e) => onUpdateSettings({ volume: parseFloat(e.target.value) })}
                      className="w-28 accent-rose-500"
                    />
                    <button
                      type="button"
                      onClick={onTestSound}
                      className="px-2.5 py-1 bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 rounded-lg text-xs font-medium hover:bg-rose-200 flex items-center gap-1"
                    >
                      <Sparkles className="w-3 h-3" /> Test
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Auto Start Toggles */}
          <div>
            <label className="text-xs font-semibold text-stone-500 dark:text-stone-400 uppercase tracking-wider block mb-3">
              Automation Toggles
            </label>
            <div className="space-y-3 bg-stone-50 dark:bg-stone-800/50 p-3.5 rounded-2xl border border-stone-200/60 dark:border-stone-700/60">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-sm font-medium text-stone-800 dark:text-stone-200 block">
                    Auto-start Breaks
                  </span>
                  <span className="text-xs text-stone-500 dark:text-stone-400">
                    Start break timer when Pomodoro finishes
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.autoStartBreaks}
                  onChange={(e) => onUpdateSettings({ autoStartBreaks: e.target.checked })}
                  className="w-4 h-4 text-rose-600 rounded border-stone-300 focus:ring-rose-500"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-stone-200/50 dark:border-stone-700/50">
                <div>
                  <span className="text-sm font-medium text-stone-800 dark:text-stone-200 block">
                    Auto-start Pomodoros
                  </span>
                  <span className="text-xs text-stone-500 dark:text-stone-400">
                    Start work timer when break finishes
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.autoStartPomodoros}
                  onChange={(e) => onUpdateSettings({ autoStartPomodoros: e.target.checked })}
                  className="w-4 h-4 text-rose-600 rounded border-stone-300 focus:ring-rose-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-stone-200 dark:border-stone-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-stone-900 dark:bg-stone-100 text-white dark:text-stone-900 rounded-xl font-medium text-sm hover:opacity-90 transition-opacity"
          >
            Save & Close
          </button>
        </div>
      </div>
    </div>
  );
};
