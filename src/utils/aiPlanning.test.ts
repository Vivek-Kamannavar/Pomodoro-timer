import test from 'node:test';
import assert from 'node:assert/strict';
import { buildFallbackPlan } from './aiPlanning';

test('builds a plan for a study goal', () => {
  const plan = buildFallbackPlan('I need to study for a React interview');

  assert.ok(plan.length >= 3);
  assert.equal(plan[0].title, 'Review React fundamentals');
  assert.equal(plan[0].estimatedPomodoros, 2);
});

test('builds a plan for a writing goal', () => {
  const plan = buildFallbackPlan('I want to write a blog post');

  assert.ok(plan.some((task) => task.title.includes('Outline')));
  assert.ok(plan.some((task) => task.estimatedPomodoros >= 1));
});
