import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPreloadOrder,
  computeCoverDrawRect,
  computeTrackProgress,
  findNearestLoadedFrame,
  progressToFrameIndex,
  stepSmoothProgress,
} from './scrollSequence';
import { SEQUENCE_FRAMES } from './frames';

test('SEQUENCE_FRAMES contains all 241 sorted jpg frames', () => {
  assert.equal(SEQUENCE_FRAMES.length, 241);
  assert.match(SEQUENCE_FRAMES[0], /ezgif-frame-001_/);
  assert.match(SEQUENCE_FRAMES[240], /ezgif-frame-241_/);
});

test('computeTrackProgress maps sticky scroll bounds accurately and clamps', () => {
  assert.equal(computeTrackProgress(0, 5400, 900), 0);
  assert.equal(computeTrackProgress(100, 5400, 900), 0);
  assert.equal(computeTrackProgress(-2250, 5400, 900), 0.5);
  assert.equal(computeTrackProgress(-4500, 5400, 900), 1);
  assert.equal(computeTrackProgress(-6000, 5400, 900), 1);
});

test('progressToFrameIndex maps [0, 1] across totalFrames', () => {
  assert.equal(progressToFrameIndex(0, 241), 0);
  assert.equal(progressToFrameIndex(0.5, 241), 120);
  assert.equal(progressToFrameIndex(1, 241), 240);
  assert.equal(progressToFrameIndex(-0.5, 241), 0);
  assert.equal(progressToFrameIndex(1.5, 241), 240);
});

test('stepSmoothProgress eases smoothly toward target and settles cleanly', () => {
  const step1 = stepSmoothProgress(0, 1, 16.67, 14);
  assert.ok(step1 > 0.15 && step1 < 0.3);

  let current = 0;
  for (let i = 0; i < 60; i++) {
    current = stepSmoothProgress(current, 1, 16.67, 14);
  }
  assert.equal(current, 1);
});

test('computeCoverDrawRect preserves aspect ratio on both wider and taller viewports', () => {
  const desktop = computeCoverDrawRect(1280, 720, 1440, 900);
  assert.equal(desktop.dHeight, 900);
  assert.equal(Math.round(desktop.dWidth), 1600);
  assert.ok(desktop.dx < 0 && desktop.dy === 0);

  const ultrawide = computeCoverDrawRect(1280, 720, 2560, 1080);
  assert.equal(ultrawide.dWidth, 2560);
  assert.equal(Math.round(ultrawide.dHeight), 1440);
  assert.ok(ultrawide.dy < 0 && ultrawide.dx === 0);
});

test('findNearestLoadedFrame returns exact match or nearest loaded fallback', () => {
  const mask = [true, false, false, true, false];
  assert.equal(findNearestLoadedFrame(0, mask), 0);
  assert.equal(findNearestLoadedFrame(1, mask), 0);
  assert.equal(findNearestLoadedFrame(2, mask), 3);
  assert.equal(findNearestLoadedFrame(4, mask), 3);
  assert.equal(findNearestLoadedFrame(0, [false, false]), -1);
});

test('buildPreloadOrder prioritizes frame 0, last frame, and covers all frames once', () => {
  const order = buildPreloadOrder(241);
  assert.equal(order.length, 241);
  assert.equal(order[0], 0);
  assert.equal(order[1], 240);
  assert.equal(new Set(order).size, 241);
});
