export interface DrawRect {
  dx: number;
  dy: number;
  dWidth: number;
  dHeight: number;
}

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function computeTrackProgress(
  rectTop: number,
  containerHeight: number,
  viewportHeight: number
): number {
  const scrollableDistance = containerHeight - viewportHeight;
  if (!Number.isFinite(scrollableDistance) || scrollableDistance <= 0) {
    return 0;
  }
  return clamp(-rectTop / scrollableDistance, 0, 1);
}

export function progressToFrameIndex(progress: number, totalFrames: number): number {
  if (totalFrames <= 1) return 0;
  const clamped = clamp(progress, 0, 1);
  return Math.round(clamped * (totalFrames - 1));
}

export function stepSmoothProgress(
  current: number,
  target: number,
  deltaMs: number,
  smoothingSpeed = 14
): number {
  const safeTarget = clamp(target, 0, 1);
  const safeCurrent = clamp(current, 0, 1);
  if (Math.abs(safeTarget - safeCurrent) < 0.00015) {
    return safeTarget;
  }
  if (!Number.isFinite(deltaMs) || deltaMs <= 0) {
    return safeCurrent;
  }
  const dtSeconds = Math.min(deltaMs, 100) / 1000;
  const alpha = 1 - Math.exp(-smoothingSpeed * dtSeconds);
  const next = safeCurrent + (safeTarget - safeCurrent) * alpha;
  return Math.abs(safeTarget - next) < 0.00015 ? safeTarget : clamp(next, 0, 1);
}

export function computeCoverDrawRect(
  srcWidth: number,
  srcHeight: number,
  destWidth: number,
  destHeight: number,
  focusX = 0.52,
  focusY = 0.25
): DrawRect {
  if (srcWidth <= 0 || srcHeight <= 0 || destWidth <= 0 || destHeight <= 0) {
    return { dx: 0, dy: 0, dWidth: 0, dHeight: 0 };
  }

  const srcRatio = srcWidth / srcHeight;
  const destRatio = destWidth / destHeight;

  if (destRatio > srcRatio) {
    const dWidth = destWidth;
    const dHeight = destWidth / srcRatio;
    return {
      dx: 0,
      dy: (destHeight - dHeight) * clamp(focusY, 0, 1),
      dWidth,
      dHeight,
    };
  }

  const dHeight = destHeight;
  const dWidth = destHeight * srcRatio;
  return {
    dx: (destWidth - dWidth) * clamp(focusX, 0, 1),
    dy: 0,
    dWidth,
    dHeight,
  };
}

export function findNearestLoadedFrame(
  targetIndex: number,
  loadedMask: ReadonlyArray<boolean>
): number {
  const len = loadedMask.length;
  if (len === 0) return -1;
  const clampedTarget = clamp(Math.round(targetIndex), 0, len - 1);
  if (loadedMask[clampedTarget]) return clampedTarget;

  for (let offset = 1; offset < len; offset++) {
    const backward = clampedTarget - offset;
    if (backward >= 0 && loadedMask[backward]) return backward;
    const forward = clampedTarget + offset;
    if (forward < len && loadedMask[forward]) return forward;
  }

  return -1;
}

export function buildPreloadOrder(totalFrames: number): number[] {
  if (totalFrames <= 0) return [];
  if (totalFrames === 1) return [0];

  const seen = new Set<number>();
  const order: number[] = [];

  const push = (idx: number) => {
    if (idx >= 0 && idx < totalFrames && !seen.has(idx)) {
      seen.add(idx);
      order.push(idx);
    }
  };

  push(0);
  push(totalFrames - 1);

  for (let stride = 32; stride >= 1; stride = Math.floor(stride / 2)) {
    for (let i = 0; i < totalFrames; i += stride) {
      push(i);
    }
    if (stride === 1) break;
  }

  return order;
}
