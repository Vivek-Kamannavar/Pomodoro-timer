export interface DailyHistoryEntry {
  id: string;
  date: string;
  completedPomodoros: number;
  focusMinutes: number;
}

export function getTodayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function upsertDailyHistoryEntry(
  history: DailyHistoryEntry[],
  date: string,
  completedPomodoros: number,
  focusMinutes: number
): DailyHistoryEntry[] {
  const existingIndex = history.findIndex((entry) => entry.date === date);

  if (existingIndex === -1) {
    return [
      ...history,
      {
        id: date,
        date,
        completedPomodoros,
        focusMinutes,
      },
    ];
  }

  return history.map((entry, index) =>
    index === existingIndex
      ? {
          ...entry,
          completedPomodoros: entry.completedPomodoros + completedPomodoros,
          focusMinutes: entry.focusMinutes + focusMinutes,
        }
      : entry
  );
}
