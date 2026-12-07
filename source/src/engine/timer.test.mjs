import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTimeline,
  totalSeconds,
  createSession,
  start,
  pause,
  tick,
  next,
  prev,
} from './timer.js';

const workout = {
  warmup: [{ exercise: 'jumping_jacks', seconds: 30 }],
  circuit: {
    rounds: 2,
    restBetweenExercises: 10,
    restBetweenRounds: 60,
    exercises: [
      { exercise: 'air_squat', seconds: 40 },
      { exercise: 'push_up', seconds: 30 },
    ],
  },
  cooldown: [{ exercise: 'plank', seconds: 20 }],
};

test('timeline has warmup, rounds with correct rests, cooldown', () => {
  const steps = buildTimeline(workout).map((s) => `${s.kind}:${s.exercise ?? 'rest'}`);
  assert.deepEqual(steps, [
    'warmup:jumping_jacks',
    'work:air_squat',
    'rest:rest',
    'work:push_up',
    'rest:rest', // round break (60s)
    'work:air_squat',
    'rest:rest',
    'work:push_up',
    'cooldown:plank',
  ]);
});

test('round break is 60s, between-exercise rest is 10s', () => {
  const steps = buildTimeline(workout);
  assert.equal(steps[2].seconds, 10);
  assert.equal(steps[4].seconds, 60);
  assert.equal(steps[4].round, 2);
});

test('total seconds adds up', () => {
  // 30 + 40 + 10 + 30 + 60 + 40 + 10 + 30 + 20
  assert.equal(totalSeconds(buildTimeline(workout)), 270);
});

test('zero-second steps are dropped', () => {
  const steps = buildTimeline({ warmup: [{ exercise: 'x', seconds: 0 }], circuit: { rounds: 1, exercises: [] } });
  assert.equal(steps.length, 0);
});

test('tick counts down and advances to next step', () => {
  let s = start(createSession(buildTimeline(workout)));
  s = tick(s, 29);
  assert.equal(s.index, 0);
  assert.equal(s.remaining, 1);
  s = tick(s, 2); // crosses into the 40s squat step
  assert.equal(s.index, 1);
  assert.equal(s.remaining, 39);
});

test('tick does nothing while paused', () => {
  let s = pause(start(createSession(buildTimeline(workout))));
  const after = tick(s, 5);
  assert.equal(after.remaining, 30);
  assert.equal(after.elapsed, 0);
});

test('session finishes at the last step', () => {
  let s = start(createSession(buildTimeline(workout)));
  s = tick(s, 10_000);
  assert.equal(s.status, 'done');
  assert.equal(s.index, buildTimeline(workout).length - 1);
});

test('next and prev move between steps', () => {
  let s = start(createSession(buildTimeline(workout)));
  s = next(s);
  assert.equal(s.index, 1);
  s = prev(s);
  assert.equal(s.index, 0);
  assert.equal(s.remaining, 30);
});
