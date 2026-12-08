import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OVERLAY_STAGES,
  computeAnchorScrollY,
  computeStageTransform,
  getActiveStageIndex,
  smoothstep,
} from './scrollOverlay';

test('smoothstep interpolates monotonically across edges', () => {
  assert.equal(smoothstep(0.2, 0.4, 0.1), 0);
  assert.ok(Math.abs(smoothstep(0.2, 0.4, 0.3) - 0.5) < 1e-12);
  assert.equal(smoothstep(0.2, 0.4, 0.5), 1);
});

test('intro stage is immediately visible at progress 0 and fades out cleanly', () => {
  const intro = OVERLAY_STAGES[0];
  const atZero = computeStageTransform(0, intro);
  assert.equal(atZero.opacity, 1);
  assert.equal(atZero.translateY, 0);
  assert.equal(atZero.active, true);

  const atMidExit = computeStageTransform(0.245, intro);
  assert.ok(atMidExit.opacity > 0.1 && atMidExit.opacity < 0.9);
  assert.ok(atMidExit.translateY < 0);

  const afterExit = computeStageTransform(0.35, intro);
  assert.equal(afterExit.opacity, 0);
  assert.equal(afterExit.active, false);
});

test('final journey stage enters smoothly and remains settled at progress 1', () => {
  const journey = OVERLAY_STAGES[3];
  const before = computeStageTransform(0.5, journey);
  assert.equal(before.opacity, 0);
  assert.equal(before.active, false);

  const atEnd = computeStageTransform(1, journey);
  assert.equal(atEnd.opacity, 1);
  assert.equal(atEnd.translateY, 0);
  assert.equal(atEnd.scale, 1);
  assert.equal(atEnd.active, true);
});

test('reducedMotion zeros out translation and scaling while preserving opacity fade', () => {
  const dna = OVERLAY_STAGES[1];
  const midEnter = computeStageTransform(0.265, dna, true);
  assert.ok(midEnter.opacity > 0 && midEnter.opacity < 1);
  assert.equal(midEnter.translateY, 0);
  assert.equal(midEnter.scale, 1);
});

test('getActiveStageIndex identifies each stage across the scroll track', () => {
  assert.equal(getActiveStageIndex(0), 0);
  assert.equal(getActiveStageIndex(0.38), 1);
  assert.equal(getActiveStageIndex(0.66), 2);
  assert.equal(getActiveStageIndex(0.95), 3);
});

test('computeAnchorScrollY computes exact scroll destination', () => {
  assert.equal(computeAnchorScrollY(0, 0, 5400, 900), 0);
  assert.equal(computeAnchorScrollY(0.5, 0, 5400, 900), 2250);
  assert.equal(computeAnchorScrollY(1, 0, 5400, 900), 4500);
});
