import { clamp } from './scrollSequence';

export interface StageRange {
  id: string;
  label: string;
  anchorProgress: number;
  enterStart: number;
  enterEnd: number;
  exitStart: number;
  exitEnd: number;
}

export interface StageTransform {
  opacity: number;
  translateY: number;
  scale: number;
  active: boolean;
}

export const OVERLAY_STAGES: readonly StageRange[] = [
  {
    id: 'intro',
    label: 'Intro',
    anchorProgress: 0,
    enterStart: 0,
    enterEnd: 0,
    exitStart: 0.20,
    exitEnd: 0.29,
  },
  {
    id: 'about-skills',
    label: 'About & Skills',
    anchorProgress: 0.38,
    enterStart: 0.22,
    enterEnd: 0.31,
    exitStart: 0.48,
    exitEnd: 0.57,
  },
  {
    id: 'projects',
    label: 'Projects',
    anchorProgress: 0.66,
    enterStart: 0.50,
    enterEnd: 0.59,
    exitStart: 0.74,
    exitEnd: 0.83,
  },
  {
    id: 'experience-contact',
    label: 'Experience',
    anchorProgress: 0.96,
    enterStart: 0.76,
    enterEnd: 0.85,
    exitStart: 1,
    exitEnd: 1,
  },
] as const;

export function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 <= edge0) return x >= edge1 ? 1 : 0;
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export function computeStageTransform(
  progress: number,
  stage: Pick<StageRange, 'enterStart' | 'enterEnd' | 'exitStart' | 'exitEnd'>,
  reducedMotion = false
): StageTransform {
  const p = clamp(progress, 0, 1);

  const entering =
    stage.enterStart === 0 && stage.enterEnd === 0
      ? 1
      : smoothstep(stage.enterStart, stage.enterEnd, p);

  const exiting =
    stage.exitStart === 1 && stage.exitEnd === 1
      ? 1
      : 1 - smoothstep(stage.exitStart, stage.exitEnd, p);

  const opacity = clamp(Math.min(entering, exiting), 0, 1);

  if (reducedMotion) {
    return {
      opacity,
      translateY: 0,
      scale: 1,
      active: opacity > 0.08,
    };
  }

  const enterOffset = (1 - entering) * 28;
  const exitOffset = (1 - exiting) * -22;
  const translateY = enterOffset + exitOffset;
  const scale = 0.97 + 0.03 * entering - 0.015 * (1 - exiting);

  return {
    opacity,
    translateY,
    scale,
    active: opacity > 0.08,
  };
}

export function getActiveStageIndex(
  progress: number,
  stages: readonly StageRange[] = OVERLAY_STAGES
): number {
  const p = clamp(progress, 0, 1);
  let bestIdx = 0;
  let bestOpacity = -1;

  for (let i = 0; i < stages.length; i++) {
    const { opacity } = computeStageTransform(p, stages[i]);
    if (opacity > bestOpacity) {
      bestOpacity = opacity;
      bestIdx = i;
    }
  }

  return bestIdx;
}

export function computeAnchorScrollY(
  anchorProgress: number,
  containerTopDoc: number,
  containerHeight: number,
  viewportHeight: number
): number {
  const scrollable = Math.max(0, containerHeight - viewportHeight);
  return Math.round(containerTopDoc + clamp(anchorProgress, 0, 1) * scrollable);
}
