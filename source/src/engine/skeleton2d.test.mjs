import { test } from 'node:test';
import assert from 'node:assert/strict';
import { POSES, poseFor } from './poses.js';
import { skeleton, R_FOOT, R_HAND } from './skeleton2d.js';

test('every pose gives finite 2D points', () => {
  for (const id of Object.keys(POSES)) {
    for (let i = 0; i <= 10; i++) {
      const pts = skeleton(poseFor(id, i / 10));
      for (const [name, p] of Object.entries(pts)) {
        assert.ok(Number.isFinite(p[0]) && Number.isFinite(p[1]), `${id} ${name} @${i / 10}`);
      }
    }
  }
});

test('lowest hand or foot touches the floor (plus lift) for every pose', () => {
  for (const id of Object.keys(POSES)) {
    for (let i = 0; i <= 10; i++) {
      const pose = poseFor(id, i / 10);
      const pts = skeleton(pose);
      const lowestTip = Math.min(
        pts.ankleL[0] - R_FOOT,
        pts.ankleR[0] - R_FOOT,
        pts.handL[0] - R_HAND,
        pts.handR[0] - R_HAND
      );
      assert.ok(Math.abs(lowestTip - pose.lift) < 1e-9, `${id} @${i / 10}: ${lowestTip}`);
    }
  }
});

test('standing figure is upright: head above hips above feet', () => {
  const pts = skeleton(poseFor('rest', 0));
  assert.ok(pts.head[0] > pts.neck[0]);
  assert.ok(pts.neck[0] > pts.hip[0]);
  assert.ok(pts.hip[0] > pts.ankleL[0]);
});

test('plank is roughly horizontal: head and feet at similar height', () => {
  const pts = skeleton(poseFor('plank', 0));
  assert.ok(Math.abs(pts.head[0] - pts.ankleL[0]) < 1.2);
  assert.ok(Math.abs(pts.head[1] - pts.ankleL[1]) > 0.5);
});
