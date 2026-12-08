import { useEffect, useRef, type RefObject } from 'react';
import {
  buildPreloadOrder,
  computeCoverDrawRect,
  computeTrackProgress,
  findNearestLoadedFrame,
  progressToFrameIndex,
  stepSmoothProgress,
} from '../utils/scrollSequence';

interface ScrollSequenceProps {
  frames: readonly string[];
  onProgress?: (progress: number) => void;
  trackRef?: RefObject<HTMLDivElement | null>;
}

const PRELOAD_CONCURRENCY = 6;
const SMOOTHING_SPEED = 14;

export function ScrollSequence({ frames, onProgress, trackRef }: ScrollSequenceProps) {
  const localContainerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;

  useEffect(() => {
    const container = localContainerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas || frames.length === 0) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let cancelled = false;
    let rafId: number | null = null;
    let lastTime = 0;

    let targetProgress = 0;
    let currentProgress = 0;
    let lastDrawnIndex = -1;
    let needsRedraw = true;
    let canvasWidth = 0;
    let canvasHeight = 0;

    const images: Array<HTMLImageElement | null> = new Array(frames.length).fill(null);
    const loadedMask: boolean[] = new Array(frames.length).fill(false);

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const updateCanvasSize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextWidth = Math.max(1, Math.round(rect.width * dpr));
      const nextHeight = Math.max(1, Math.round(rect.height * dpr));

      if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth;
        canvas.height = nextHeight;
        canvasWidth = nextWidth;
        canvasHeight = nextHeight;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        needsRedraw = true;
      } else {
        canvasWidth = nextWidth;
        canvasHeight = nextHeight;
      }
    };

    const drawFrame = (frameIndex: number) => {
      const img = images[frameIndex];
      if (!img || !loadedMask[frameIndex] || canvasWidth <= 0 || canvasHeight <= 0) {
        return false;
      }

      const { dx, dy, dWidth, dHeight } = computeCoverDrawRect(
        img.naturalWidth || 1280,
        img.naturalHeight || 720,
        canvasWidth,
        canvasHeight
      );

      ctx.drawImage(img, dx, dy, dWidth, dHeight);
      lastDrawnIndex = frameIndex;
      needsRedraw = false;
      return true;
    };

    const renderCurrentState = () => {
      const desiredIndex = progressToFrameIndex(currentProgress, frames.length);
      const nearestIndex = findNearestLoadedFrame(desiredIndex, loadedMask);

      canvas.dataset.frame = String(desiredIndex);
      canvas.dataset.progress = currentProgress.toFixed(4);
      onProgressRef.current?.(currentProgress);

      if (nearestIndex !== -1 && (nearestIndex !== lastDrawnIndex || needsRedraw)) {
        drawFrame(nearestIndex);
        canvas.dataset.renderedFrame = String(nearestIndex);
      }
    };

    const tick = (now: number) => {
      if (cancelled) return;

      const deltaMs = lastTime === 0 ? 16.67 : now - lastTime;
      lastTime = now;

      if (motionQuery.matches) {
        currentProgress = targetProgress;
      } else {
        currentProgress = stepSmoothProgress(
          currentProgress,
          targetProgress,
          deltaMs,
          SMOOTHING_SPEED
        );
      }

      renderCurrentState();

      if (Math.abs(targetProgress - currentProgress) > 0.00015 && !motionQuery.matches) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentProgress = targetProgress;
        renderCurrentState();
        rafId = null;
        lastTime = 0;
      }
    };

    const scheduleTick = () => {
      if (rafId === null && !cancelled) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const syncTargetFromScroll = () => {
      const rect = container.getBoundingClientRect();
      targetProgress = computeTrackProgress(rect.top, container.offsetHeight, window.innerHeight);
      scheduleTick();
    };

    const loadFrame = (index: number): Promise<void> => {
      return new Promise((resolve) => {
        if (cancelled) {
          resolve();
          return;
        }
        const img = new Image();
        img.decoding = 'async';
        img.src = frames[index];
        images[index] = img;

        const finish = async () => {
          if (cancelled) {
            resolve();
            return;
          }
          try {
            if (typeof img.decode === 'function') {
              await img.decode();
            }
          } catch {
            // Fallback to onload bitmap if decode rejects
          }
          if (!cancelled) {
            loadedMask[index] = true;
            const desiredIndex = progressToFrameIndex(currentProgress, frames.length);
            if (
              lastDrawnIndex === -1 ||
              Math.abs(index - desiredIndex) <= Math.abs(lastDrawnIndex - desiredIndex)
            ) {
              needsRedraw = true;
              scheduleTick();
            }
          }
          resolve();
        };

        img.onload = () => {
          void finish();
        };
        img.onerror = () => {
          resolve();
        };
      });
    };

    const startPreloading = async () => {
      const order = buildPreloadOrder(frames.length);
      if (order.length === 0) return;

      // Load frame 0 immediately for instant first paint
      await loadFrame(order[0]);

      let cursor = 1;
      const worker = async () => {
        while (!cancelled && cursor < order.length) {
          const nextIndex = order[cursor++];
          await loadFrame(nextIndex);
        }
      };

      const workers = Array.from(
        { length: Math.min(PRELOAD_CONCURRENCY, Math.max(0, order.length - 1)) },
        () => worker()
      );
      await Promise.all(workers);
    };

    updateCanvasSize();
    syncTargetFromScroll();
    currentProgress = targetProgress;
    void startPreloading();

    const resizeObserver = new ResizeObserver(() => {
      updateCanvasSize();
      syncTargetFromScroll();
      renderCurrentState();
    });
    resizeObserver.observe(canvas);

    window.addEventListener('scroll', syncTargetFromScroll, { passive: true });
    window.addEventListener('resize', syncTargetFromScroll, { passive: true });

    return () => {
      cancelled = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      resizeObserver.disconnect();
      window.removeEventListener('scroll', syncTargetFromScroll);
      window.removeEventListener('resize', syncTargetFromScroll);
    };
  }, [frames]);

  return (
    <div
      ref={(el) => {
        localContainerRef.current = el;
        if (trackRef) {
          trackRef.current = el;
        }
      }}
      data-testid="scroll-sequence-track"
      className="relative h-[550vh] w-full bg-[#0d120c]"
    >
      <div className="sticky top-0 h-dvh w-full overflow-hidden">
        <canvas
          ref={canvasRef}
          data-testid="scroll-sequence-canvas"
          aria-label="Scroll-driven image sequence animation"
          className="block h-full w-full"
        />
      </div>
    </div>
  );
}
