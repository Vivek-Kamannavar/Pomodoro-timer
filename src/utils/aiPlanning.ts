export interface PlannedTask {
  title: string;
  estimatedPomodoros: number;
}

export function buildFallbackPlan(goal: string): PlannedTask[] {
  const normalizedGoal = goal.toLowerCase();

  if (normalizedGoal.includes('write') || normalizedGoal.includes('blog') || normalizedGoal.includes('article')) {
    return [
      { title: 'Outline your main points', estimatedPomodoros: 2 },
      { title: 'Draft the opening and body', estimatedPomodoros: 3 },
      { title: 'Revise and polish the final version', estimatedPomodoros: 2 },
    ];
  }

  if (normalizedGoal.includes('study') || normalizedGoal.includes('learn') || normalizedGoal.includes('interview')) {
    return [
      { title: 'Review React fundamentals', estimatedPomodoros: 2 },
      { title: 'Practice coding exercises', estimatedPomodoros: 3 },
      { title: 'Summarize weak areas and review notes', estimatedPomodoros: 1 },
    ];
  }

  if (normalizedGoal.includes('code') || normalizedGoal.includes('build') || normalizedGoal.includes('project')) {
    return [
      { title: 'Define the core requirements', estimatedPomodoros: 2 },
      { title: 'Implement the first working version', estimatedPomodoros: 4 },
      { title: 'Test and refine the experience', estimatedPomodoros: 2 },
    ];
  }

  return [
    { title: 'Break the goal into a clear first step', estimatedPomodoros: 2 },
    { title: 'Work on the main milestone', estimatedPomodoros: 3 },
    { title: 'Review the outcome and plan the next step', estimatedPomodoros: 1 },
  ];
}

export async function generatePlan(goal: string): Promise<PlannedTask[]> {
  if (!import.meta.env.VITE_GEMINI_API_KEY) {
    return buildFallbackPlan(goal);
  }

  try {
    const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=' + import.meta.env.VITE_GEMINI_API_KEY, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `Create a concise Pomodoro plan for this goal: ${goal}. Return JSON with an array named tasks where each item has title and estimatedPomodoros.`,
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error('AI request failed');
    }

    const data = await response.json();
    const content = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    const jsonMatch = content.match(/\{[\s\S]*\}/);

    if (!jsonMatch) {
      throw new Error('No JSON returned');
    }

    const parsed = JSON.parse(jsonMatch[0]);
    if (!Array.isArray(parsed.tasks)) {
      throw new Error('Invalid AI plan response');
    }

    return parsed.tasks.map((task: { title?: string; estimatedPomodoros?: number }) => ({
      title: task.title ?? 'Untitled task',
      estimatedPomodoros: Math.max(1, Number(task.estimatedPomodoros ?? 1)),
    }));
  } catch {
    return buildFallbackPlan(goal);
  }
}
