import { test } from 'node:test';
import assert from 'node:assert/strict';
import { POSES, PERIOD, poseFor } from './poses.js';

test('every exercise has a period and a pose', () => {
  for (const id of Object.keys(POSES)) {
    assert.ok(PERIOD[id] > 0, `${id} has a period`);
  }
});

test('every pose value is a finite number', () => {
  for (const id of Object.keys(POSES)) {
    for (let i = 0; i <= 20; i++) {
      const pose = poseFor(id, i / 20);
      for (const [key, value] of Object.entries(pose)) {
        assert.ok(Number.isFinite(value), `${id} @${i / 20}: ${key} is ${value}`);
      }
    }
  }
});

test('poses repeat after one cycle', () => {
  for (const id of Object.keys(POSES)) {
    const a = poseFor(id, 0.3);
    const b = poseFor(id, 1.3);
    for (const key of Object.keys(a)) {
      assert.ok(Math.abs(a[key] - b[key]) < 1e-9, `${id}: ${key} differs after one cycle`);
    }
  }
});

test('unknown exercise falls back to the rest pose', () => {
  assert.deepEqual(poseFor('does_not_exist', 0.2), poseFor('rest', 0.2));
});

test('jumping jacks raise the arms overhead at mid-cycle', () => {
  assert.ok(poseFor('jumping_jacks', 0.5).abL > 2.5);
  assert.ok(poseFor('jumping_jacks', 0).abL < 0.3);
});

test('air squat drops the torso forward and bends the hips at mid-cycle', () => {
  const bottom = poseFor('air_squat', 0.5);
  assert.ok(bottom.hipL > 1.0);
  assert.ok(bottom.lean > 0.3);
});
