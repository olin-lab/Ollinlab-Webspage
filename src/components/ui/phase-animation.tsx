'use client';

import { useState, useEffect, useCallback, useRef, type ReactNode } from 'react';

// ── Types ──

export type PhaseStyle = {
  opacity?: number;
  blur?: number;
  scale?: number;
  translateY?: number;
  color?: string;
};

export type LineConfig = {
  text: string | ReactNode;
  tags?: string[];
};

export type PhaseConfig = {
  name: string;
  label: string;
  duration: number;
  styles: Record<string, PhaseStyle>;
};

export type AnimationConfig = {
  title: string;
  lines: LineConfig[];
  phases: PhaseConfig[];
  finalSummary?: string;
};

// ── Constants ──

const EASING = 'cubic-bezier(0.25, 1, 0.5, 1)';
const TRANSITION_MS = 1400;
const ANIM_HEIGHT = 520;

// ── Component ──

export function PhaseAnimation({ config }: { config: AnimationConfig }) {
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [started, setStarted] = useState(false);
  const [crossfading, setCrossfading] = useState(false);
  const animRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const skipTransitionRef = useRef(false);

  const { lines, phases, title, finalSummary } = config;
  const currentPhase = phases[phaseIdx];

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  const runSequence = useCallback((fromEnd = false) => {
    clearTimers();
    if (fromEnd) {
      skipTransitionRef.current = true;
      setCrossfading(true);
    }
    setPhaseIdx(0);

    if (fromEnd) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          skipTransitionRef.current = false;
        });
      });
    }

    let elapsed = phases[0].duration;
    const timers: ReturnType<typeof setTimeout>[] = [];

    for (let i = 1; i < phases.length; i++) {
      const idx = i;
      timers.push(setTimeout(() => setPhaseIdx(idx), elapsed));
      elapsed += phases[i].duration;
    }

    // Loop
    timers.push(setTimeout(() => runSequence(true), elapsed));

    if (fromEnd) {
      timers.push(
        setTimeout(() => setCrossfading(false), phases[0].duration - 300)
      );
    }

    timersRef.current = timers;
  }, [clearTimers, phases]);

  // Start animation on mount with a small delay
  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setPhaseIdx(phases.length - 1);
      setStarted(true);
      return;
    }

    // Small delay to let mount/reveal settle, then start
    const startTimer = setTimeout(() => {
      setStarted(true);
      runSequence();
    }, 600);

    return () => {
      clearTimeout(startTimer);
      clearTimers();
    };
  }, [runSequence, clearTimers, phases.length]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const getLineStyle = (line: LineConfig): React.CSSProperties => {
    let phaseStyle: PhaseStyle = currentPhase.styles['default'] || {};
    if (line.tags) {
      for (const tag of line.tags) {
        if (currentPhase.styles[tag]) {
          phaseStyle = { ...phaseStyle, ...currentPhase.styles[tag] };
          break;
        }
      }
    }

    const noTransition = skipTransitionRef.current || !started;

    return {
      opacity: crossfading && phaseIdx === 0 ? 0.3 : (phaseStyle.opacity ?? 1),
      filter: phaseStyle.blur ? `blur(${phaseStyle.blur}px)` : 'none',
      transform: `translateY(${phaseStyle.translateY ?? 0}px) scale(${phaseStyle.scale ?? 1})`,
      color: phaseStyle.color || 'inherit',
      transition: noTransition
        ? 'none'
        : `opacity ${TRANSITION_MS}ms ${EASING}, filter ${TRANSITION_MS}ms ${EASING}, transform 0.4s ${EASING}, color ${TRANSITION_MS}ms ease-out`,
    };
  };

  return (
    <div ref={animRef} className="relative max-w-3xl ml-auto" style={{ height: ANIM_HEIGHT }}>
      <div className="relative">
        <div className="rounded-sm bg-card p-7 shadow-2xl shadow-foreground/12 overflow-hidden">
          <p className="text-[10px] md:text-[11px] font-code text-muted-foreground font-medium mb-5 tracking-widest uppercase">
            {title}
          </p>
          <div className="space-y-[6px]">
            {lines.map((line, i) => (
              <p
                key={i}
                className="text-[8px] md:text-[9.5px] font-code leading-relaxed whitespace-pre-wrap"
                style={getLineStyle(line)}
              >
                {line.text || '\u00A0'}
              </p>
            ))}
          </div>

          {finalSummary && (
            <div
              className="mt-6 pt-4 border-t border-border"
              style={{
                opacity: phaseIdx === phases.length - 1 && !crossfading ? 1 : 0,
                transform: phaseIdx === phases.length - 1 ? 'translateY(0)' : 'translateY(8px)',
                transition: skipTransitionRef.current
                  ? 'none'
                  : `opacity ${TRANSITION_MS}ms ${EASING}, transform ${TRANSITION_MS}ms ${EASING}`,
              }}
            >
              <p className="font-code text-[9.5px] md:text-[11px] font-medium text-foreground">
                {finalSummary}
              </p>
            </div>
          )}
        </div>

        <div
          className="absolute inset-0 rounded-sm bg-muted -z-10"
          style={{ transform: 'rotate(0.8deg) translate(5px, 7px)' }}
        />
        <div
          className="absolute inset-0 rounded-sm bg-muted/50 -z-20"
          style={{ transform: 'rotate(2.2deg) translate(10px, 12px)' }}
        />
      </div>

      <p
        className="font-code text-[10px] text-muted-foreground uppercase tracking-widest mt-5 text-center"
        style={{
          opacity: crossfading ? 0 : 1,
          transition: crossfading ? 'none' : 'opacity 0.3s ease-out',
        }}
      >
        {currentPhase.label}
      </p>
    </div>
  );
}
