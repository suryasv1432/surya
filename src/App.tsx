import { useCallback, useRef } from 'react';
import { PortfolioOverlays } from './components/PortfolioOverlays';
import { ScrollSequence } from './components/ScrollSequence';
import { SEQUENCE_FRAMES } from './utils/frames';
import { computeAnchorScrollY } from './utils/scrollOverlay';

export default function App() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressListenerRef = useRef<((progress: number) => void) | null>(null);

  const registerProgressListener = useCallback(
    (listener: (progress: number) => void) => {
      progressListenerRef.current = listener;
    },
    []
  );

  const handleProgress = useCallback((progress: number) => {
    progressListenerRef.current?.(progress);
  }, []);

  const handleJumpToProgress = useCallback((anchorProgress: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const containerTopDoc = window.scrollY + rect.top;
    const targetY = computeAnchorScrollY(
      anchorProgress,
      containerTopDoc,
      track.offsetHeight,
      window.innerHeight
    );
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: targetY,
      behavior: reduced ? 'auto' : 'smooth',
    });
  }, []);

  return (
    <main className="relative w-full bg-[#0d120c]">
      <ScrollSequence
        frames={SEQUENCE_FRAMES}
        onProgress={handleProgress}
        trackRef={trackRef}
      />
      <PortfolioOverlays
        registerProgressListener={registerProgressListener}
        onJumpToProgress={handleJumpToProgress}
      />
    </main>
  );
}
