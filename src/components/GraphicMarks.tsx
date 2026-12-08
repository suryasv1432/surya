import type { RefObject } from 'react';
import { Globe, ShoppingBag, Sparkles, UtensilsCrossed } from 'lucide-react';
import type { PortfolioProject } from '../data/portfolioContent';

export function CircularStamp({
  stampRef,
}: {
  stampRef?: RefObject<SVGSVGElement | null>;
}) {
  return (
    <svg
      ref={stampRef}
      viewBox="0 0 180 180"
      aria-hidden="true"
      className="h-32 w-32 md:h-40 md:w-40 select-none text-white/80 drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)] will-change-transform"
    >
      <defs>
        <path
          id="art-director-circle"
          d="M 90, 90 m -62, 0 a 62,62 0 1,1 124,0 a 62,62 0 1,1 -124,0"
        />
      </defs>
      <text
        fill="currentColor"
        fontSize="10"
        fontWeight="700"
        letterSpacing="2.6"
        className="font-display uppercase"
      >
        <textPath href="#art-director-circle" startOffset="0%">
          AI WEBSITE DESIGNER · AI WEBSITE DESIGNER ·
        </textPath>
      </text>
    </svg>
  );
}

export function GreenSquiggleArrow() {
  return (
    <svg
      viewBox="0 0 88 86"
      fill="none"
      aria-hidden="true"
      className="h-14 w-14 md:h-16 md:w-16 text-[#6EEB4B] drop-shadow-[0_2px_8px_rgba(110,235,75,0.35)]"
    >
      <path
        d="M66 10 C 78 24, 58 40, 48 34 C 38 28, 48 52, 22 68"
        stroke="currentColor"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 53 L 18 71 L 36 69"
        stroke="currentColor"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function GreenLeftArrow() {
  return (
    <svg
      viewBox="0 0 72 34"
      fill="none"
      aria-hidden="true"
      className="h-6 w-12 text-[#6EEB4B] drop-shadow-[0_2px_6px_rgba(110,235,75,0.35)]"
    >
      <path
        d="M64 17 C 46 18, 28 16, 10 17"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M22 7 L 8 17 L 22 27"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ProjectPreviewBadge({ project }: { project: PortfolioProject }) {
  const Icon =
    project.id === 'pride-restaurant'
      ? UtensilsCrossed
      : project.id === 'jai-sree-krishna'
        ? ShoppingBag
        : project.id === 'surya-styles'
          ? Sparkles
          : Globe;

  return (
    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] text-[#6EEB4B]">
      <Icon className="h-5 w-5" aria-hidden="true" />
    </div>
  );
}
