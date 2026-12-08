import { useEffect, useRef, useState } from 'react';
import {
  Download,
  ExternalLink,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import { PORTFOLIO_DATA } from '../data/portfolioContent';
import {
  OVERLAY_STAGES,
  computeStageTransform,
  getActiveStageIndex,
} from '../utils/scrollOverlay';
import {
  CircularStamp,
  GreenLeftArrow,
  GreenSquiggleArrow,
  ProjectPreviewBadge,
} from './GraphicMarks';

interface PortfolioOverlaysProps {
  registerProgressListener: (listener: (progress: number) => void) => void;
  onJumpToProgress: (anchorProgress: number) => void;
}

export function PortfolioOverlays({
  registerProgressListener,
  onJumpToProgress,
}: PortfolioOverlaysProps) {
  const [activeStage, setActiveStage] = useState(0);
  const stageRefs = useRef<Array<HTMLDivElement | null>>([]);
  const stampRef = useRef<SVGSVGElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const activeStageRef = useRef(0);

  useEffect(() => {
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const applyProgress = (progress: number) => {
      const reducedMotion = motionQuery.matches;

      OVERLAY_STAGES.forEach((stage, index) => {
        const el = stageRefs.current[index];
        if (!el) return;
        const { opacity, translateY, scale, active } = computeStageTransform(
          progress,
          stage,
          reducedMotion
        );
        el.style.opacity = opacity.toFixed(4);
        el.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        el.style.pointerEvents = active ? 'auto' : 'none';
        el.setAttribute('aria-hidden', active ? 'false' : 'true');
      });

      if (stampRef.current && !reducedMotion) {
        stampRef.current.style.transform = `rotate(${(progress * 180).toFixed(2)}deg)`;
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${Math.max(0.02, progress).toFixed(4)})`;
      }

      const nextActive = getActiveStageIndex(progress);
      if (nextActive !== activeStageRef.current) {
        activeStageRef.current = nextActive;
        setActiveStage(nextActive);
      }
    };

    registerProgressListener(applyProgress);
    applyProgress(0);
  }, [registerProgressListener]);

  return (
    <div
      data-testid="portfolio-overlays"
      data-active-stage={OVERLAY_STAGES[activeStage]?.id ?? 'intro'}
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      {/* Atmospheric readability scrim that leaves the center portrait luminous */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/60 via-black/15 to-black/75"
      />

      {/* STAGE 1: Intro, Hero Display Title, Resume & WhatsApp CTAs, Education */}
      <div
        ref={(el) => {
          stageRefs.current[0] = el;
        }}
        data-testid="stage-intro"
        className="absolute inset-0 will-change-[opacity,transform]"
      >
        <div className="relative h-full w-full px-5 pt-5 sm:px-10 sm:pt-9 lg:px-14 lg:pt-11">
          {/* Top-Left Giant Display Lockup + Primary Actions */}
          <div className="max-w-xl">
            <h1 className="font-display text-[2.45rem] font-black leading-[0.88] tracking-tight text-white/95 drop-shadow-[0_6px_28px_rgba(0,0,0,0.55)] sm:text-[3.85rem] lg:text-[4.85rem]">
              <span className="block whitespace-nowrap">{PORTFOLIO_DATA.firstName}</span>
              <span className="block whitespace-nowrap">{PORTFOLIO_DATA.lastName}</span>
            </h1>
            <p className="mt-2.5 font-display text-xs font-extrabold tracking-[0.14em] text-[#6EEB4B] drop-shadow-[0_2px_10px_rgba(0,0,0,0.7)] sm:text-base lg:text-lg">
              {PORTFOLIO_DATA.title}
            </p>
            <p className="mt-1.5 max-w-md text-xs font-medium leading-relaxed text-white/85 drop-shadow-[0_2px_8px_rgba(0,0,0,0.75)] sm:text-[13px]">
              {PORTFOLIO_DATA.headline}
            </p>

            {/* Primary CTA Buttons */}
            <div className="mt-4 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <a
                href={PORTFOLIO_DATA.resumePdfUrl}
                download={PORTFOLIO_DATA.resumeFileName}
                className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-[#6EEB4B] px-4 py-2.5 text-xs font-bold text-[#0d120c] shadow-lg transition-transform duration-150 hover:scale-[1.02] hover:bg-[#7ef35d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:px-5 sm:text-[13px]"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Download My Resume</span>
              </a>
              <a
                href={PORTFOLIO_DATA.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-white/25 bg-neutral-950/75 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-md shadow-lg transition-colors duration-150 hover:border-[#6EEB4B]/70 hover:text-[#6EEB4B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6EEB4B] sm:px-5 sm:text-[13px]"
              >
                <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Hire Me</span>
              </a>
            </div>
          </div>

          {/* Top-Right Education Card + Green Squiggle Arrow */}
          <div className="mt-4 hidden max-w-[310px] sm:block md:absolute md:right-10 md:top-10 md:mt-0 lg:right-14 lg:top-11">
            <section
              aria-label="Education"
              className="rounded-2xl border border-white/15 bg-neutral-950/76 p-4 backdrop-blur-md shadow-xl"
            >
              <h2 className="font-display text-sm font-extrabold tracking-wide text-[#6EEB4B]">
                {PORTFOLIO_DATA.education.heading}
              </h2>
              <ul className="mt-2 space-y-2 text-[11.5px] leading-snug text-white/85">
                {PORTFOLIO_DATA.education.items.map((edu) => (
                  <li key={edu.credential}>
                    <p className="font-semibold text-white">{edu.credential}</p>
                    {edu.institution && (
                      <p className="text-[11px] text-white/65">{edu.institution}</p>
                    )}
                  </li>
                ))}
              </ul>
            </section>
            <div className="ml-2 mt-1 hidden lg:block">
              <GreenSquiggleArrow />
            </div>
          </div>

          {/* Circular Rotating Stamp beside shoulder */}
          <div className="pointer-events-none absolute right-[16%] top-[52%] hidden md:block lg:right-[21%]">
            <CircularStamp stampRef={stampRef} />
          </div>

          {/* Vertical Edge Tag */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 [writing-mode:vertical-rl] rotate-180 font-display text-[11px] font-bold tracking-[0.22em] text-white/60 sm:block"
          >
            {PORTFOLIO_DATA.edgeTag}
          </div>
        </div>
      </div>

      {/* STAGE 2: About Me & Technical / Professional Skills */}
      <div
        ref={(el) => {
          stageRefs.current[1] = el;
        }}
        data-testid="stage-about-skills"
        className="absolute inset-0 will-change-[opacity,transform]"
      >
        <div className="relative h-full w-full">
          {/* Left Glass Card: About Me */}
          <section
            aria-label="About Me"
            className="absolute bottom-20 left-4 right-4 max-h-[54dvh] overflow-y-auto rounded-2xl border border-white/15 bg-neutral-950/80 p-5 backdrop-blur-md shadow-2xl sm:left-8 sm:right-auto sm:w-[390px] sm:p-6 md:bottom-auto md:top-1/2 md:max-h-[78dvh] md:-translate-y-1/2 lg:left-14 lg:w-[425px]"
          >
            <h2 className="font-display text-lg font-extrabold tracking-tight text-white sm:text-xl">
              {PORTFOLIO_DATA.about.heading}
            </h2>

            <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-white/80">
              <span className="font-semibold text-[#6EEB4B]">
                {PORTFOLIO_DATA.about.nationality}
              </span>
              <span aria-hidden="true">·</span>
              <span>Hyderabad, Telangana</span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-white/85 sm:text-[13.5px]">
              {PORTFOLIO_DATA.about.summary}
            </p>

            <div className="mt-3.5 border-t border-white/10 pt-3 text-xs text-white/80">
              <p className="font-semibold text-white">Languages</p>
              <p className="mt-0.5 text-white/75">{PORTFOLIO_DATA.about.languages}</p>
            </div>

            <div className="mt-3 border-t border-white/10 pt-3 text-[11.5px] text-white/75">
              <p className="font-semibold text-[#6EEB4B]">Open to Roles In</p>
              <p className="mt-0.5 leading-relaxed">
                {PORTFOLIO_DATA.about.targetRoles.join(' · ')}
              </p>
            </div>

            {/* Mobile-only Education & Skills Summary */}
            <div className="mt-3 border-t border-white/10 pt-3 md:hidden">
              <p className="font-display text-[11px] font-extrabold tracking-wider text-[#6EEB4B]">
                EDUCATION
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-white/80">
                {PORTFOLIO_DATA.education.items[0].credential} ·{' '}
                {PORTFOLIO_DATA.education.items[2].credential}
              </p>
              <p className="mt-2 font-display text-[11px] font-extrabold tracking-wider text-[#6EEB4B]">
                KEY SKILLS
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-white/75">
                {PORTFOLIO_DATA.technicalSkills.slice(0, 5).join(' · ')}
              </p>
            </div>
          </section>

          {/* Right Glass Card: Technical & Professional Skills */}
          <aside
            aria-label="Technical and Professional Skills"
            className="absolute right-8 top-1/2 hidden max-h-[78dvh] w-[300px] -translate-y-1/2 overflow-y-auto rounded-2xl border border-white/15 bg-neutral-950/78 p-5 backdrop-blur-md shadow-2xl md:block lg:right-14 lg:w-[340px]"
          >
            <h2 className="font-display text-sm font-extrabold tracking-wide text-[#6EEB4B]">
              TECHNICAL SKILLS
            </h2>
            <ul className="mt-2 space-y-1.5 text-[12.5px] leading-snug text-white/85">
              {PORTFOLIO_DATA.technicalSkills.map((skill) => (
                <li key={skill}>{skill}</li>
              ))}
            </ul>

            <div className="mt-4 border-t border-white/10 pt-3.5">
              <h2 className="font-display text-sm font-extrabold tracking-wide text-[#6EEB4B]">
                PROFESSIONAL SKILLS
              </h2>
              <ul className="mt-2 space-y-1.5 text-[12.5px] leading-snug text-white/85">
                {PORTFOLIO_DATA.professionalSkills.map((skill) => (
                  <li key={skill}>{skill}</li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>

      {/* STAGE 3: Portfolio Projects with Live Links */}
      <div
        ref={(el) => {
          stageRefs.current[2] = el;
        }}
        data-testid="stage-projects"
        className="absolute inset-0 will-change-[opacity,transform]"
      >
        <div className="relative h-full w-full">
          {/* Desktop Top-Right Identity Echo */}
          <div className="pointer-events-none absolute right-10 top-10 hidden text-right md:block lg:right-14">
            <p className="font-display text-2xl font-black tracking-tight text-white/90">
              {PORTFOLIO_DATA.firstName} {PORTFOLIO_DATA.lastName}
            </p>
            <p className="font-display text-xs font-bold tracking-[0.14em] text-[#6EEB4B]">
              {PORTFOLIO_DATA.title}
            </p>
          </div>

          <section
            aria-label="Portfolio Projects"
            className="absolute bottom-20 left-4 right-4 max-h-[56dvh] overflow-y-auto sm:left-8 sm:right-auto sm:w-[400px] md:bottom-auto md:top-1/2 md:max-h-[82dvh] md:-translate-y-1/2 lg:left-14 lg:w-[435px]"
          >
            <div className="mb-3 flex items-center justify-between px-1">
              <h2 className="font-display text-xl font-extrabold tracking-tight text-white">
                <span className="text-[#6EEB4B]">PORTFOLIO</span> PROJECTS
              </h2>
              <GreenLeftArrow />
            </div>

            <div className="flex flex-col gap-3">
              {PORTFOLIO_DATA.projects.map((project) => (
                <article
                  key={project.id}
                  className="rounded-2xl border border-white/15 bg-neutral-950/80 p-4 backdrop-blur-md shadow-2xl transition-colors duration-150 hover:border-[#6EEB4B]/45"
                >
                  <div className="flex items-start gap-3.5">
                    <ProjectPreviewBadge project={project} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold text-[#6EEB4B]">
                        {project.category}
                      </p>
                      <h3 className="mt-0.5 font-display text-base font-extrabold tracking-tight text-white">
                        {project.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-white/75">
                        {project.description}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-white/10 pt-2.5">
                        <span className="truncate text-[11px] text-white/55">
                          {project.accentLabel}
                        </span>
                        <a
                          href={project.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Visit ${project.title} live website`}
                          className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-[#6EEB4B] hover:text-[#0d120c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6EEB4B]"
                        >
                          <span>Visit Site</span>
                          <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* STAGE 4: Work Experience Timeline & Contact Me */}
      <div
        ref={(el) => {
          stageRefs.current[3] = el;
        }}
        data-testid="stage-experience-contact"
        className="absolute inset-0 will-change-[opacity,transform]"
      >
        <div className="relative h-full w-full">
          {/* Left Contact Me Card (Desktop) */}
          <section
            aria-label="Contact Me"
            className="absolute bottom-14 left-8 hidden w-[345px] rounded-2xl border border-white/15 bg-neutral-950/80 p-5 backdrop-blur-md shadow-2xl md:block lg:left-14"
          >
            <h2 className="font-display text-sm font-extrabold tracking-[0.12em] text-[#6EEB4B]">
              CONTACT ME
            </h2>
            <div className="mt-3 space-y-2.5 text-xs text-white/90">
              <a
                href={PORTFOLIO_DATA.contact.phoneHref}
                className="flex items-center gap-2.5 tabular-nums transition-colors hover:text-[#6EEB4B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6EEB4B]"
              >
                <Phone className="h-4 w-4 shrink-0 text-white/70" aria-hidden="true" />
                <span>{PORTFOLIO_DATA.contact.phone}</span>
              </a>
              <a
                href={PORTFOLIO_DATA.contact.emailHref}
                className="flex items-center gap-2.5 transition-colors hover:text-[#6EEB4B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6EEB4B]"
              >
                <Mail className="h-4 w-4 shrink-0 text-white/70" aria-hidden="true" />
                <span className="truncate">{PORTFOLIO_DATA.contact.email}</span>
              </a>
              <a
                href={PORTFOLIO_DATA.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 tabular-nums transition-colors hover:text-[#6EEB4B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6EEB4B]"
              >
                <MessageCircle className="h-4 w-4 shrink-0 text-[#6EEB4B]" aria-hidden="true" />
                <span>{PORTFOLIO_DATA.contact.whatsappLabel}</span>
              </a>
              <p className="flex items-start gap-2.5 text-white/80">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-white/70" aria-hidden="true" />
                <span>{PORTFOLIO_DATA.contact.location}</span>
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3.5">
              <a
                href={PORTFOLIO_DATA.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#6EEB4B] px-3.5 py-2 text-xs font-bold text-[#0d120c] transition-colors hover:bg-[#7ef35d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Hire Me</span>
              </a>
              <a
                href={PORTFOLIO_DATA.resumePdfUrl}
                download={PORTFOLIO_DATA.resumeFileName}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-white/20 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:border-[#6EEB4B]/60 hover:text-[#6EEB4B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6EEB4B]"
              >
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Download My Resume</span>
              </a>
            </div>
          </section>

          {/* Right Work Experience Timeline Card */}
          <section
            aria-label="Work Experience"
            className="absolute bottom-20 left-4 right-4 max-h-[56dvh] overflow-y-auto rounded-2xl border border-white/15 bg-neutral-950/82 p-5 backdrop-blur-md shadow-2xl sm:left-auto sm:right-8 sm:w-[420px] sm:p-6 md:bottom-auto md:top-1/2 md:max-h-[78dvh] md:-translate-y-1/2 lg:right-14 lg:w-[455px]"
          >
            <h2 className="font-display text-lg font-extrabold tracking-tight text-white sm:text-xl">
              WORK EXPERIENCE
            </h2>
            <ol className="relative mt-4 space-y-4 border-l border-white/15 pl-4">
              {PORTFOLIO_DATA.experience.map((job) => (
                <li key={`${job.company}-${job.duration}`} className="relative">
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full border-2 ${
                      job.highlight
                        ? 'border-[#6EEB4B] bg-[#0d120c]'
                        : 'border-white/50 bg-[#0d120c]'
                    }`}
                  />
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                    <h3
                      className={`font-display text-xs font-extrabold tracking-wide ${
                        job.highlight ? 'text-[#6EEB4B]' : 'text-white'
                      }`}
                    >
                      {job.role}
                    </h3>
                    <span className="text-[11px] font-medium text-white/60 tabular-nums">
                      {job.duration}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[13px] font-semibold text-white/95">
                    {job.company}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-white/75">
                    {job.responsibilities}
                  </p>
                  {job.achievement && (
                    <p className="mt-1.5 text-xs font-semibold text-[#6EEB4B]">
                      Achievement: {job.achievement}
                    </p>
                  )}
                </li>
              ))}
            </ol>

            {/* Mobile Contact & Action Strip */}
            <div className="mt-4 space-y-2 border-t border-white/10 pt-3.5 text-xs text-white/85 md:hidden">
              <p className="font-display text-[11px] font-extrabold tracking-wider text-[#6EEB4B]">
                CONTACT ME
              </p>
              <a
                href={PORTFOLIO_DATA.contact.emailHref}
                className="flex items-center gap-2 hover:text-[#6EEB4B]"
              >
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#6EEB4B]" aria-hidden="true" />
                <span className="truncate">{PORTFOLIO_DATA.contact.email}</span>
              </a>
              <a
                href={PORTFOLIO_DATA.contact.phoneHref}
                className="flex items-center gap-2 tabular-nums hover:text-[#6EEB4B]"
              >
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#6EEB4B]" aria-hidden="true" />
                <span>{PORTFOLIO_DATA.contact.phone}</span>
              </a>
              <p className="flex items-start gap-2 text-white/75">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6EEB4B]" aria-hidden="true" />
                <span>{PORTFOLIO_DATA.contact.location}</span>
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <a
                  href={PORTFOLIO_DATA.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#6EEB4B] px-3 py-1.5 text-[11px] font-bold text-[#0d120c]"
                >
                  <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Hire Me</span>
                </a>
                <a
                  href={PORTFOLIO_DATA.resumePdfUrl}
                  download={PORTFOLIO_DATA.resumeFileName}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-white/20 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-white"
                >
                  <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Download My Resume</span>
                </a>
              </div>
            </div>
          </section>
        </div>
      </div>

      {/* Bottom Interactive Chapter Switcher & Scroll Progress Indicator */}
      <nav
        aria-label="Scroll sections"
        className="pointer-events-auto fixed bottom-4 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-1.5"
      >
        <div className="h-[2px] w-full max-w-[260px] overflow-hidden rounded-full bg-white/15">
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-[#6EEB4B] will-change-transform"
            style={{ transform: 'scaleX(0.02)' }}
          />
        </div>
        <div className="flex items-center gap-1 rounded-xl border border-white/15 bg-neutral-950/80 p-1 backdrop-blur-md shadow-xl">
          {OVERLAY_STAGES.map((stage, idx) => {
            const isActive = activeStage === idx;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => onJumpToProgress(stage.anchorProgress)}
                aria-current={isActive ? 'step' : undefined}
                className={`whitespace-nowrap shrink-0 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6EEB4B] sm:px-3 sm:text-xs ${
                  isActive
                    ? 'bg-white/12 text-[#6EEB4B]'
                    : 'text-white/70 hover:text-white'
                }`}
              >
                {stage.label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
