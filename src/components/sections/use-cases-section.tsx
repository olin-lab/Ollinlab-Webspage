'use client';

import { useState, useEffect, useCallback, useRef, useMemo, createContext, useContext } from 'react';
import { useI18n } from '@/lib/i18n';

// ── Color palette ──
const PRIMARY = 'hsl(240 10% 9%)';
const BG = 'hsl(0 0% 99%)';
const ACCENT = 'hsl(258 30% 35%)';
const MUTED = 'hsl(240 5% 40%)';
const BORDER = 'hsl(240 6% 90%)';
const TEAL = 'hsl(165 75% 48%)';

// Dark viewport
const VP_BG = 'hsl(240 10% 6%)';
const VP_PANEL = 'hsl(240 10% 9%)';
const VP_BORDER = 'hsl(240 10% 18%)';
const VP_GRID = 'hsl(240 10% 14% / 0.35)';
const VP_TEXT = 'hsl(240 5% 45%)';
const VP_TEXT_MID = 'hsl(240 5% 62%)';
const VP_TEXT_HI = 'hsl(0 0% 88%)';
const VP_ACCENT = 'hsl(258 35% 70%)';
const VP_ACCENT_DIM = 'hsl(240 8% 28%)';
const VP_SUCCESS = 'hsl(0 0% 75%)';

const SANS = "'Sora', system-ui, sans-serif";
const BRAND = "'Archivo', system-ui, sans-serif";
const MONO = "'JetBrains Mono', ui-monospace, monospace";

const EASE = 'cubic-bezier(0.25, 1, 0.5, 1)';

// ── Easing functions ──
const Easing = {
  linear: (t: number) => t,
  easeInQuad: (t: number) => t * t,
  easeOutQuad: (t: number) => t * (2 - t),
  easeInOutQuad: (t: number) => (t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t),
  easeInCubic: (t: number) => t * t * t,
  easeOutCubic: (t: number) => (--t) * t * t + 1,
  easeInOutCubic: (t: number) => (t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1),
  easeOutQuart: (t: number) => 1 - (--t) * t * t * t,
  easeOutBack: (t: number) => {
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
};

// ── Helpers ──
const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const fadeIn = (t: number, start: number, dur = 0.5) => clamp((t - start) / dur, 0, 1);
const fadeOut = (t: number, start: number, dur = 0.5) => 1 - clamp((t - start) / dur, 0, 1);
const window2 = (t: number, inS: number, inD: number, outS: number, outD: number) =>
  fadeIn(t, inS, inD) * fadeOut(t, outS, outD);

// ── Timeline context ──
type TimelineCtx = { time: number; duration: number };
const TimelineContext = createContext<TimelineCtx>({ time: 0, duration: 38 });
const useTime = () => useContext(TimelineContext).time;

// ── Sprite ──
type SpriteCtx = { localTime: number; progress: number; duration: number };
const SpriteContext = createContext<SpriteCtx>({ localTime: 0, progress: 0, duration: 0 });
const useSprite = () => useContext(SpriteContext);

function Sprite({ start = 0, end = Infinity, children }: { start?: number; end?: number; children: React.ReactNode }) {
  const { time } = useContext(TimelineContext);
  const visible = time >= start && time <= end;
  if (!visible) return null;

  const duration = end - start;
  const localTime = Math.max(0, time - start);
  const progress = duration > 0 && isFinite(duration) ? clamp(localTime / duration, 0, 1) : 0;

  return (
    <SpriteContext.Provider value={{ localTime, progress, duration }}>
      {children}
    </SpriteContext.Provider>
  );
}

// ── Constants ──
const DURATION = 38;
const STAGE_W = 1920;
const STAGE_H = 1080;

// ═══════════════════════════════════════════════════════════════
// ACT 0 — Cold open (0–3s)
// ═══════════════════════════════════════════════════════════════
function ActOpen() {
  const { localTime: t } = useSprite();
  const { t: tr } = useI18n();
  const eyebrowOp = window2(t, 0.2, 0.5, 2.6, 0.4);
  const titleOp = window2(t, 0.5, 0.7, 2.6, 0.4);
  const subOp = window2(t, 0.9, 0.6, 2.6, 0.4);
  const cardOp = window2(t, 0.6, 0.6, 2.6, 0.4);
  const cardY = lerp(20, 0, Easing.easeOutQuart(fadeIn(t, 0.6, 0.7)));

  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 200, width: 900 }}>
        <div style={{
          fontFamily: MONO, fontSize: 16, color: MUTED, fontWeight: 500,
          letterSpacing: '0.18em', textTransform: 'uppercase' as const,
          marginBottom: 28, opacity: eyebrowOp,
        }}>
          <span style={{ color: TEAL }}>/</span> {tr('anim.today')}
        </div>
        <div style={{
          fontFamily: SANS, fontSize: 128, fontWeight: 600,
          color: PRIMARY, letterSpacing: '-0.03em', lineHeight: 1.05,
          opacity: titleOp,
          transform: `translateY(${(1 - titleOp) * 16}px)`,
        }}>
          {tr('anim.open.l1')}<br />
          {tr('anim.open.l2')}<br />
          <span style={{ color: TEAL }}>{tr('anim.open.l3')}</span>
        </div>
        <div style={{
          marginTop: 40, fontFamily: SANS, fontSize: 22, color: MUTED,
          fontWeight: 300, lineHeight: 1.6, maxWidth: 560, opacity: subOp,
        }}>
          {tr('anim.open.sub')}
        </div>
      </div>

      {/* Cascading task cards — pile-up of manual work */}
      {[
        { id: '001', label: tr('anim.card.process'), time: '~ 8 min', status: 'active', x: 1120, y: 200, delay: 0.5 },
        { id: '002', label: tr('anim.card.verify'), time: '~ 12 min', status: 'pending', x: 1180, y: 340, delay: 0.7 },
        { id: '003', label: tr('anim.card.match'), time: '~ 15 min', status: 'pending', x: 1100, y: 480, delay: 0.9 },
        { id: '004', label: tr('anim.card.flag'), time: '~ 6 min', status: 'queued', x: 1200, y: 620, delay: 1.1 },
        { id: '005', label: tr('anim.card.route'), time: '~ 20 min', status: 'queued', x: 1140, y: 760, delay: 1.3 },
      ].map((card) => {
        const cOp = window2(t, card.delay, 0.5, 2.6, 0.4);
        const cY = lerp(18, 0, Easing.easeOutQuart(fadeIn(t, card.delay, 0.6)));
        return (
          <div key={card.id} style={{
            position: 'absolute', left: card.x, top: card.y,
            width: 260, height: 110,
            background: BG, border: `1px solid ${BORDER}`, borderRadius: 6,
            opacity: cOp, transform: `translateY(${cY}px)`,
            padding: 18, display: 'flex', flexDirection: 'column' as const, gap: 10,
          }}>
            <div style={{
              fontFamily: MONO, fontSize: 11, color: MUTED, letterSpacing: '0.04em',
              display: 'flex', justifyContent: 'space-between',
            }}>
              <span>task_{card.id}</span>
              <span style={{ color: card.status === 'active' ? PRIMARY : MUTED }}>
                ● {card.status}
              </span>
            </div>
            <div style={{ fontFamily: SANS, fontSize: 18, color: PRIMARY, fontWeight: 500, letterSpacing: '-0.01em' }}>
              {card.label}
            </div>
            <div style={{ fontFamily: MONO, fontSize: 11, color: MUTED }}>
              {card.time} · {tr('anim.manual')}
            </div>
          </div>
        );
      })}
    </>
  );
}

// ═══════════════════════════════════════════════════════════════
// ACT 1 — Overload (3–8s)
// ═══════════════════════════════════════════════════════════════
function ActOverload() {
  const { localTime: t } = useSprite();
  const { t: tr, ta } = useI18n();

  const N = 60;
  const tasks = useMemo(() => Array.from({ length: N }, (_, i) => {
    const r1 = Math.sin(i * 12.9898) * 43758.5453;
    const r2 = Math.sin(i * 78.233) * 43758.5453;
    const r3 = Math.sin(i * 39.346) * 43758.5453;
    const rx = r1 - Math.floor(r1);
    const ry = r2 - Math.floor(r2);
    const rd = r3 - Math.floor(r3);
    return {
      x: 100 + rx * 1720,
      y: -80 - rd * 600,
      targetY: 100 + ry * 880,
      delay: 0.1 + (i / N) * 2.6,
      rotation: (rd - 0.5) * 5,
      kind: i % 4,
    };
  }), []);

  const titleOp = window2(t, 0.0, 0.5, 4.4, 0.5);
  const counterOp = window2(t, 0.6, 0.5, 4.4, 0.5);
  const counter = Math.floor(lerp(1, 847, Easing.easeInQuad(clamp(t / 4.0, 0, 1))));

  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 110, width: 1680, opacity: titleOp }}>
        <div style={{
          fontFamily: MONO, fontSize: 13, color: MUTED,
          letterSpacing: '0.18em', textTransform: 'uppercase' as const, marginBottom: 22,
        }}>
          / {tr('anim.overload.eyebrow')}
        </div>
        <div style={{
          fontFamily: SANS, fontSize: 100, fontWeight: 600,
          color: PRIMARY, letterSpacing: '-0.03em', lineHeight: 1.05,
        }}>
          {tr('anim.overload.title1')}<span style={{ color: TEAL }}>{tr('anim.overload.title2')}</span>
        </div>
      </div>

      <div style={{
        position: 'absolute', right: 120, top: 270, textAlign: 'right' as const, opacity: counterOp,
      }}>
        <div style={{
          fontFamily: MONO, fontSize: 12, color: MUTED,
          letterSpacing: '0.18em', textTransform: 'uppercase' as const, marginBottom: 14,
        }}>
          {tr('anim.overload.tasks')}
        </div>
        <div style={{
          fontFamily: SANS, fontSize: 168, fontWeight: 600,
          color: PRIMARY, letterSpacing: '-0.04em', lineHeight: 0.85,
          fontVariantNumeric: 'tabular-nums',
        }}>
          {counter.toLocaleString('en-US')}
        </div>
        <div style={{
          fontFamily: MONO, fontSize: 12, color: MUTED, letterSpacing: '0.04em', marginTop: 14,
        }}>
          {tr('anim.overload.growing')}
        </div>
      </div>

      <div style={{ position: 'absolute', left: 0, top: 540, right: 0, bottom: 0, overflow: 'hidden' }}>
        {tasks.map((task, i) => {
          const op = clamp((t - task.delay) / 0.4, 0, 1);
          const fall = Easing.easeInQuad(clamp((t - task.delay) / 1.2, 0, 1));
          const y = lerp(task.y, task.targetY - 540, fall);
          const settled = clamp((t - task.delay - 1.0) / 0.5, 0, 1);
          const jitter = settled > 0 ? Math.sin(t * 8 + i) * 1.0 : 0;
          const labels = ta('anim.overload.labels');

          return (
            <div key={i} style={{
              position: 'absolute', left: task.x, top: y + jitter,
              width: 134, height: 56,
              background: BG, border: `1px solid ${BORDER}`, borderRadius: 6,
              opacity: op * 0.94, transform: `rotate(${task.rotation}deg)`,
              padding: '8px 10px', boxShadow: '0 4px 14px rgba(20,20,40,0.05)',
            }}>
              <div style={{ fontFamily: MONO, fontSize: 9, color: MUTED, letterSpacing: '0.04em' }}>
                #{(1024 + i * 13).toString(16).toUpperCase().slice(-4)}
              </div>
              <div style={{
                fontFamily: SANS, fontSize: 11, color: PRIMARY, fontWeight: 500,
                marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
              }}>
                {labels[task.kind]}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════
// ACT 2 — Map (8–14s)
// ═══════════════════════════════════════════════════════════════
function ActMap() {
  const { localTime: t } = useSprite();
  const { t: tr, ta } = useI18n();

  const quotes = [
    { x: 760, y: 220, text: '"I email it and hope someone sees it"', delay: 0.4, w: 400 },
    { x: 1240, y: 320, text: '"the spreadsheet is on Carlos\'s desktop"', delay: 0.7, w: 420 },
    { x: 820, y: 460, text: '"I check three systems to find one number"', delay: 1.0, w: 420 },
    { x: 1280, y: 560, text: '"I retype everything from the scan"', delay: 1.3, w: 380 },
    { x: 880, y: 700, text: '"approval is a reply-all saying OK"', delay: 1.6, w: 380 },
  ];

  const assembleStart = 3.0;
  const nodes = [
    { id: 'a', label: 'Request', fx: 820, fy: 280, w: 200, h: 60 },
    { id: 'b', label: 'Email', fx: 1080, fy: 280, w: 200, h: 60 },
    { id: 'c', label: 'WhatsApp', fx: 1340, fy: 280, w: 200, h: 60 },
    { id: 'd', label: 'PDF / scan', fx: 820, fy: 420, w: 200, h: 60 },
    { id: 'e', label: 'Data entry', fx: 1080, fy: 420, w: 200, h: 60 },
    { id: 'f', label: 'Approval', fx: 1340, fy: 420, w: 200, h: 60 },
    { id: 'g', label: 'Record', fx: 950, fy: 560, w: 200, h: 60 },
    { id: 'h', label: 'Notify', fx: 1210, fy: 560, w: 200, h: 60 },
  ];
  const edges: [string, string][] = [
    ['a', 'b'], ['b', 'c'], ['a', 'd'], ['b', 'e'], ['c', 'f'],
    ['d', 'g'], ['e', 'g'], ['f', 'h'], ['g', 'h'],
  ];

  const titleOp = window2(t, 0.0, 0.5, 5.4, 0.5);

  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 220, width: 600, opacity: titleOp }}>
        <div style={{
          fontFamily: MONO, fontSize: 16, color: MUTED, fontWeight: 500,
          letterSpacing: '0.18em', textTransform: 'uppercase' as const, marginBottom: 22,
        }}>
          <span style={{ color: TEAL }}>/</span> {tr('anim.map.eyebrow')}
        </div>
        <div style={{
          fontFamily: SANS, fontSize: 88, fontWeight: 600,
          color: PRIMARY, letterSpacing: '-0.03em', lineHeight: 1.05,
        }}>
          {tr('anim.map.title1')}<br />{tr('anim.map.title2')}
        </div>
        <div style={{
          marginTop: 28, fontFamily: SANS, fontSize: 20, color: MUTED,
          lineHeight: 1.6, maxWidth: 480, fontWeight: 300,
        }}>
          {tr('anim.map.sub')}
        </div>
      </div>

      <svg style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        width="1920" height="1080" viewBox="0 0 1920 1080">
        {edges.map(([a, b], i) => {
          const na = nodes.find(n => n.id === a)!;
          const nb = nodes.find(n => n.id === b)!;
          const drawStart = assembleStart + 0.7 + i * 0.06;
          const dp = clamp((t - drawStart) / 0.5, 0, 1);
          const x1 = na.fx + na.w / 2, y1 = na.fy + na.h;
          const x2 = nb.fx + nb.w / 2, y2 = nb.fy;
          return (
            <line key={i}
              x1={x1} y1={y1}
              x2={x1 + (x2 - x1) * dp} y2={y1 + (y2 - y1) * dp}
              stroke={PRIMARY} strokeWidth={1.2}
              strokeDasharray="4 4" opacity={0.35 * dp}
            />
          );
        })}
      </svg>

      {quotes.map((q, i) => {
        const target = nodes[i % nodes.length];
        const appear = fadeIn(t, q.delay, 0.4);
        const collapse = clamp((t - assembleStart - i * 0.05) / 0.7, 0, 1);
        const ce = Easing.easeInOutCubic(collapse);
        const cx = lerp(q.x, target.fx + target.w / 2 - q.w / 2, ce);
        const cy = lerp(q.y, target.fy + target.h / 2 - 22, ce);
        const op = appear * (1 - collapse);
        const float = Math.sin(t * 1.3 + i) * 4 * (1 - collapse);

        return (
          <div key={i} style={{
            position: 'absolute', left: cx, top: cy + float,
            width: q.w * (1 - collapse * 0.5),
            fontFamily: SANS, fontStyle: 'italic',
            fontSize: 19 - collapse * 5, fontWeight: 400,
            color: PRIMARY, opacity: op,
            padding: '10px 16px',
            background: 'rgba(255,255,255,0.92)',
            border: `1px solid ${BORDER}`, borderRadius: 6,
            backdropFilter: 'blur(2px)',
          }}>
            {q.text}
          </div>
        );
      })}

      {nodes.map((n, i) => {
        const appearAt = assembleStart + 0.5 + i * 0.06;
        const op = fadeIn(t, appearAt, 0.4);
        return (
          <div key={n.id} style={{
            position: 'absolute', left: n.fx, top: n.fy,
            width: n.w, height: n.h,
            border: `1px solid ${BORDER}`, borderRadius: 6, background: BG,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: MONO, fontSize: 12, color: PRIMARY, letterSpacing: '0.04em',
            opacity: op, transform: `scale(${0.92 + 0.08 * op})`,
          }}>
            {n.label}
          </div>
        );
      })}
    </>
  );
}

// ═══════════════════════════════════════════════════════════════
// ACT 3 — Optimize (14–20s)
// ═══════════════════════════════════════════════════════════════
function ActOptimize() {
  const { localTime: t } = useSprite();
  const { t: tr } = useI18n();

  const nodes = [
    { id: 'a', label: 'Request', fx: 820, fy: 280, w: 200, h: 60, kind: 'human' },
    { id: 'b', label: 'Email', fx: 1080, fy: 280, w: 200, h: 60, kind: 'ai' },
    { id: 'c', label: 'WhatsApp', fx: 1340, fy: 280, w: 200, h: 60, kind: 'flag' },
    { id: 'd', label: 'PDF / scan', fx: 820, fy: 420, w: 200, h: 60, kind: 'ai' },
    { id: 'e', label: 'Data entry', fx: 1080, fy: 420, w: 200, h: 60, kind: 'flag' },
    { id: 'f', label: 'Approval', fx: 1340, fy: 420, w: 200, h: 60, kind: 'human' },
    { id: 'g', label: 'Record', fx: 950, fy: 560, w: 200, h: 60, kind: 'ai' },
    { id: 'h', label: 'Notify', fx: 1210, fy: 560, w: 200, h: 60, kind: 'ai' },
  ];

  const splitStart = 2.6;
  const splitP = clamp((t - splitStart) / 1.4, 0, 1);
  const se = Easing.easeInOutCubic(splitP);

  const humanList = nodes.filter(n => n.kind === 'human' || n.kind === 'flag');
  const aiList = nodes.filter(n => n.kind === 'ai');
  const targetFor = (n: typeof nodes[0]) => {
    if (n.kind === 'ai') {
      const idx = aiList.findIndex(x => x.id === n.id);
      return { x: 1180, y: 300 + idx * 96 };
    } else {
      const idx = humanList.findIndex(x => x.id === n.id);
      return { x: 820, y: 300 + idx * 96 };
    }
  };

  const titleOp = window2(t, 0.0, 0.5, 5.4, 0.5);

  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 220, width: 600, opacity: titleOp }}>
        <div style={{
          fontFamily: MONO, fontSize: 16, color: MUTED, fontWeight: 500,
          letterSpacing: '0.18em', textTransform: 'uppercase' as const, marginBottom: 22,
        }}>
          <span style={{ color: TEAL }}>/</span> {tr('anim.opt.eyebrow')}
        </div>
        <div style={{
          fontFamily: SANS, fontSize: 88, fontWeight: 600,
          color: PRIMARY, letterSpacing: '-0.03em', lineHeight: 1.05,
        }}>
          {tr('anim.opt.title1')}<br />{tr('anim.opt.title2')}
        </div>
        <div style={{
          marginTop: 28, fontFamily: SANS, fontSize: 20, color: MUTED,
          lineHeight: 1.6, maxWidth: 480, fontWeight: 300,
        }}>
          {tr('anim.opt.sub')}
        </div>
      </div>

      {splitP > 0.1 && (
        <>
          <div style={{
            position: 'absolute', left: 820, top: 240,
            fontFamily: MONO, fontSize: 12, color: PRIMARY,
            letterSpacing: '0.18em', textTransform: 'uppercase' as const, opacity: splitP,
            display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: PRIMARY }} />
            Human
          </div>
          <div style={{
            position: 'absolute', left: 1180, top: 240,
            fontFamily: MONO, fontSize: 12, color: PRIMARY,
            letterSpacing: '0.18em', textTransform: 'uppercase' as const, opacity: splitP,
            display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <span style={{ width: 8, height: 8, background: PRIMARY }} />
            {tr('anim.opt.system')}
          </div>
          <div style={{
            position: 'absolute', left: 1100, top: 280,
            width: 1, height: 380 * splitP, background: BORDER, opacity: splitP,
          }} />
        </>
      )}

      {nodes.map((n) => {
        const target = targetFor(n);
        const x = lerp(n.fx, target.x, se);
        const y = lerp(n.fy, target.y, se);
        const isFlag = n.kind === 'flag';
        const pulse = isFlag && t < splitStart ? Math.sin(t * 6) * 0.5 + 0.5 : 0;
        const finalKind = isFlag ? 'human' : n.kind;
        const isAI = finalKind === 'ai';
        const borderColor = isAI ? PRIMARY : BORDER;
        const bg = isAI && splitP > 0.6 ? PRIMARY : BG;
        const textColor = isAI && splitP > 0.6 ? BG : PRIMARY;

        return (
          <div key={n.id} style={{
            position: 'absolute', left: x, top: y,
            width: 200, height: 60,
            border: `1px solid ${borderColor}`, borderRadius: 6, background: bg,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: MONO, fontSize: 12, color: textColor, letterSpacing: '0.04em',
            boxShadow: isFlag && t < splitStart
              ? `0 0 0 ${4 + pulse * 6}px hsla(165, 75%, 48%, ${0.15 + pulse * 0.2})`
              : 'none',
            transition: `background 600ms ${EASE}, color 600ms ${EASE}, border-color 600ms ${EASE}, box-shadow 200ms`,
          }}>
            {n.label}
          </div>
        );
      })}

      {[
        { x: 1340 + 220, y: 280, text: 'no audit trail' },
        { x: 1340 + 220, y: 420, text: 'error-prone input' },
      ].map((f, i) => {
        const op = fadeIn(t, 0.7 + i * 0.4, 0.5) * fadeOut(t, splitStart, 0.5);
        return (
          <div key={i} style={{
            position: 'absolute', left: f.x, top: f.y + 18,
            opacity: op, display: 'flex', alignItems: 'center', gap: 10,
          }}>
            <span style={{ width: 18, height: 1, background: MUTED }} />
            <span style={{
              fontFamily: MONO, fontSize: 11, color: MUTED,
              letterSpacing: '0.04em', whiteSpace: 'nowrap',
            }}>
              ✕ {f.text}
            </span>
          </div>
        );
      })}
    </>
  );
}

// ═══════════════════════════════════════════════════════════════
// ACT 4 — Build (20–28s) — DARK VIEWPORT
// ═══════════════════════════════════════════════════════════════
function ActBuild() {
  const { localTime: t } = useSprite();
  const { t: tr } = useI18n();

  const aiNodes = [
    { x: 1100, y: 320, label: 'parse', icon: '⌬' },
    { x: 1100, y: 440, label: 'extract', icon: '◇' },
    { x: 1100, y: 560, label: 'validate', icon: '◉' },
  ];

  const docs = useMemo(() => Array.from({ length: 14 }, (_, i) => ({
    label: ['invoice.pdf', 'message.txt', 'scan.jpg', 'email.eml', 'form.pdf'][i % 5],
    delay: 0.4 + i * 0.45,
    lane: i % 3,
  })), []);

  const rows = [
    { id: 'INV-4821', vendor: 'Materials SA', amount: '$ 18,420', date: 'Apr 12', ok: true },
    { id: 'INV-4822', vendor: 'North Logistics', amount: '$  3,250', date: 'Apr 13', ok: true },
    { id: 'INV-4823', vendor: 'Services MX', amount: '$ 11,990', date: 'Apr 14', ok: true },
    { id: 'INV-4824', vendor: 'Central Storage', amount: '$  7,180', date: 'Apr 15', ok: false },
    { id: 'INV-4825', vendor: 'Distributor B', amount: '$ 22,640', date: 'Apr 15', ok: true },
    { id: 'INV-4826', vendor: 'Packaging GR', amount: '$  4,470', date: 'Apr 16', ok: true },
  ];

  const tableX = 1380, tableY = 280;
  const colW = [110, 170, 120, 90, 30];
  const rowH = 36;
  const tableW = colW.reduce((a, b) => a + b, 0);
  const titleOp = window2(t, 0.0, 0.5, 7.4, 0.5);

  const vpX = 720, vpY = 200, vpW = 1080, vpH = 720;
  const vpOp = fadeIn(t, 0.0, 0.6);

  const scanY = ((t * (vpH / 8)) % vpH);
  const statusPulse = 0.5 + 0.5 * Math.sin(t * Math.PI);

  return (
    <>
      <div style={{ position: 'absolute', left: 120, top: 220, width: 560, opacity: titleOp }}>
        <div style={{
          fontFamily: MONO, fontSize: 16, color: MUTED, fontWeight: 500,
          letterSpacing: '0.18em', textTransform: 'uppercase' as const, marginBottom: 22,
        }}>
          <span style={{ color: TEAL }}>/</span> {tr('anim.build.eyebrow')}
        </div>
        <div style={{
          fontFamily: SANS, fontSize: 88, fontWeight: 600,
          color: PRIMARY, letterSpacing: '-0.03em', lineHeight: 1.05,
        }}>
          {tr('anim.build.title1')}<br />{tr('anim.build.title2')}
        </div>
        <div style={{
          marginTop: 28, fontFamily: SANS, fontSize: 20, color: MUTED,
          lineHeight: 1.6, maxWidth: 460, fontWeight: 300,
        }}>
          {tr('anim.build.sub')}
        </div>
      </div>

      {/* Dark viewport */}
      <div style={{
        position: 'absolute', left: vpX, top: vpY, width: vpW, height: vpH,
        background: VP_BG, borderRadius: 8, opacity: vpOp, overflow: 'hidden',
        boxShadow: `0 0 0 1px ${VP_BORDER}, 0 4px 40px -10px hsl(240 10% 4% / 0.6)`,
        transform: `translateY(${(1 - vpOp) * 16}px)`,
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          backgroundImage: `linear-gradient(${VP_GRID} 1px, transparent 1px), linear-gradient(90deg, ${VP_GRID} 1px, transparent 1px)`,
          backgroundSize: '32px 32px',
        }} />
        <div style={{
          position: 'absolute', left: 0, right: 0, top: scanY, height: 80,
          background: `linear-gradient(180deg, transparent 0%, ${VP_ACCENT} 50%, transparent 100%)`,
          opacity: 0.08, pointerEvents: 'none',
        }} />
        {(['tl', 'tr', 'bl', 'br'] as const).map((pos) => {
          const s: React.CSSProperties = {
            position: 'absolute', width: 18, height: 18,
            ...(pos === 'tl' ? { top: 12, left: 12, borderTop: `1px solid ${VP_ACCENT_DIM}`, borderLeft: `1px solid ${VP_ACCENT_DIM}` } :
              pos === 'tr' ? { top: 12, right: 12, borderTop: `1px solid ${VP_ACCENT_DIM}`, borderRight: `1px solid ${VP_ACCENT_DIM}` } :
              pos === 'bl' ? { bottom: 40, left: 12, borderBottom: `1px solid ${VP_ACCENT_DIM}`, borderLeft: `1px solid ${VP_ACCENT_DIM}` } :
              { bottom: 40, right: 12, borderBottom: `1px solid ${VP_ACCENT_DIM}`, borderRight: `1px solid ${VP_ACCENT_DIM}` }),
          };
          return <div key={pos} style={s} />;
        })}
        <div style={{
          position: 'absolute', left: 0, right: 0, bottom: 0, height: 28,
          borderTop: `1px solid ${VP_BORDER}`, background: VP_PANEL,
          display: 'flex', alignItems: 'center', padding: '0 18px', gap: 14,
          fontFamily: MONO, fontSize: 10, color: VP_TEXT,
          letterSpacing: '0.15em', textTransform: 'uppercase' as const,
        }}>
          <span style={{
            width: 8, height: 8, borderRadius: '50%', background: VP_SUCCESS,
            boxShadow: `0 0 ${4 + statusPulse * 8}px ${VP_SUCCESS}`,
          }} />
          <span style={{ color: VP_TEXT_MID }}>{tr('anim.build.status')}</span>
          <span style={{ color: VP_BORDER }}>|</span>
          <span>{tr('anim.build.tools')}</span>
          <span style={{ color: VP_BORDER }}>|</span>
          <span>latency · 1.2s</span>
          <span style={{ color: VP_BORDER }}>|</span>
          <span style={{ color: VP_ACCENT }}>● rec</span>
          <span style={{ marginLeft: 'auto' }}>vp.build_03</span>
        </div>
      </div>

      {/* SVG flow lines */}
      <svg style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
        width="1920" height="1080" viewBox="0 0 1920 1080">
        <defs>
          <filter id="vpGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        {aiNodes.map((ai, i) => {
          const x1 = ai.x + 140, y1 = ai.y + 22;
          const x2 = tableX - 20, y2 = tableY + 60 + i * 80;
          const cx = (x1 + x2) / 2;
          const path = `M ${x1} ${y1} Q ${cx} ${y1}, ${cx} ${(y1 + y2) / 2} T ${x2} ${y2}`;
          const op = fadeIn(t, 1.5 + i * 0.2, 0.6);
          return (
            <path key={i} d={path}
              fill="none" stroke={VP_TEXT_MID} strokeWidth={1.5}
              opacity={0.45 * op * vpOp}
              filter="url(#vpGlow)"
            />
          );
        })}
      </svg>

      {/* AI processing nodes */}
      {aiNodes.map((ai, i) => {
        const op = fadeIn(t, 0.5 + i * 0.15, 0.4) * vpOp;
        const pulse = 0.7 + 0.3 * (Math.sin(t * 4 + i * 1.2) * 0.5 + 0.5);
        return (
          <div key={ai.label} style={{
            position: 'absolute', left: ai.x, top: ai.y,
            width: 140, height: 44,
            background: VP_PANEL, border: `1px solid ${VP_BORDER}`, borderRadius: 6,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            fontFamily: MONO, fontSize: 11, color: VP_TEXT_HI,
            letterSpacing: '0.16em', textTransform: 'uppercase' as const,
            opacity: op,
            boxShadow: `0 0 ${16 * pulse}px hsl(240 10% 60% / 0.12)`,
            transform: `scale(${0.92 + 0.08 * op})`,
          }}>
            <span style={{ fontSize: 14, color: VP_TEXT_MID }}>{ai.icon}</span>
            {ai.label}
          </div>
        );
      })}

      {/* Streaming documents */}
      {docs.map((d, i) => {
        const lifetime = 1.4;
        const localT = t - d.delay;
        if (localT < 0 || localT > lifetime + 0.4) return null;
        const ai = aiNodes[d.lane];
        const startX = 760;
        const startY = 340 + d.lane * 100;
        const p = clamp(localT / lifetime, 0, 1);
        const ep = Easing.easeInOutCubic(p);
        const x = lerp(startX, ai.x - 20, ep);
        const y = lerp(startY, ai.y, ep);
        const op = (p < 0.85 ? 1 : 1 - (p - 0.85) / 0.15) * vpOp;
        return (
          <div key={i} style={{
            position: 'absolute', left: x, top: y,
            width: 116, height: 38,
            background: VP_PANEL, border: `1px solid ${VP_BORDER}`, borderRadius: 4,
            display: 'flex', alignItems: 'center', gap: 8, padding: '0 10px', opacity: op,
          }}>
            <span style={{ width: 14, height: 18, background: VP_TEXT, opacity: 0.5, flexShrink: 0 }} />
            <span style={{
              fontFamily: MONO, fontSize: 9.5, color: VP_TEXT_MID,
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>
              {d.label}
            </span>
          </div>
        );
      })}

      {/* Output table */}
      <div style={{
        position: 'absolute', left: tableX, top: tableY, width: tableW,
        background: VP_PANEL, border: `1px solid ${VP_BORDER}`, borderRadius: 6,
        opacity: fadeIn(t, 0.6, 0.5) * vpOp, overflow: 'hidden',
      }}>
        <div style={{
          display: 'flex', height: 34, borderBottom: `1px solid ${VP_BORDER}`,
          fontFamily: MONO, fontSize: 10, color: VP_TEXT,
          letterSpacing: '0.16em', textTransform: 'uppercase' as const,
          background: 'hsl(240 10% 11%)',
        }}>
          {['ID', 'Vendor', 'Amount', 'Date', ''].map((h, i) => (
            <div key={i} style={{
              width: colW[i], padding: '0 10px',
              display: 'flex', alignItems: 'center',
              borderRight: i < 4 ? `1px solid ${VP_BORDER}` : 'none',
            }}>{h}</div>
          ))}
        </div>
        {rows.map((r, i) => {
          const op = fadeIn(t, 2.2 + i * 0.3, 0.3);
          const flash = op > 0.7 && op < 1 ? 'hsl(0 0% 100% / 0.04)' : 'transparent';
          return (
            <div key={r.id} style={{
              display: 'flex', height: rowH,
              borderBottom: i < rows.length - 1 ? `1px solid ${VP_BORDER}` : 'none',
              fontFamily: MONO, fontSize: 11.5, color: VP_TEXT_HI,
              opacity: op, background: flash,
              transition: `background 400ms ${EASE}`,
            }}>
              <div style={{ width: colW[0], padding: '0 10px', display: 'flex', alignItems: 'center', borderRight: `1px solid ${VP_BORDER}`, color: VP_TEXT_HI }}>{r.id}</div>
              <div style={{ width: colW[1], padding: '0 10px', display: 'flex', alignItems: 'center', borderRight: `1px solid ${VP_BORDER}` }}>{r.vendor}</div>
              <div style={{ width: colW[2], padding: '0 10px', display: 'flex', alignItems: 'center', borderRight: `1px solid ${VP_BORDER}`, fontVariantNumeric: 'tabular-nums' }}>{r.amount}</div>
              <div style={{ width: colW[3], padding: '0 10px', display: 'flex', alignItems: 'center', borderRight: `1px solid ${VP_BORDER}`, color: VP_TEXT_MID }}>{r.date}</div>
              <div style={{ width: colW[4], display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ width: 7, height: 7, background: r.ok ? VP_SUCCESS : VP_TEXT, borderRadius: '50%' }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Tools downstream */}
      {t > 4.5 && (
        <div style={{
          position: 'absolute', left: tableX, top: tableY + 34 + rows.length * rowH + 24,
          width: tableW, opacity: fadeIn(t, 4.5, 0.5),
        }}>
          <div style={{
            fontFamily: MONO, fontSize: 10, color: VP_TEXT,
            letterSpacing: '0.16em', textTransform: 'uppercase' as const, marginBottom: 12,
          }}>
            ↳ delivered to
          </div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' as const }}>
            {['ERP', 'Postgres', 'Slack', 'Sheets', 'Email'].map((tool, i) => (
              <div key={tool} style={{
                padding: '5px 10px',
                border: `1px solid ${VP_BORDER}`, borderRadius: 4,
                fontFamily: MONO, fontSize: 10, color: VP_TEXT_MID,
                letterSpacing: '0.14em', textTransform: 'uppercase' as const,
                opacity: fadeIn(t, 4.7 + i * 0.1, 0.3),
              }}>{tool}</div>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

// ═══════════════════════════════════════════════════════════════
// ACT 5 — Scale (28–34s)
// ═══════════════════════════════════════════════════════════════
function ActScale() {
  const { localTime: t } = useSprite();
  const { t: tr } = useI18n();
  const beforeMin = Math.floor(lerp(0, 47, Easing.easeOutQuart(clamp(t / 1.2, 0, 1))));
  const afterSec = Math.floor(lerp(0, 3, Easing.easeOutQuart(clamp((t - 0.6) / 1.6, 0, 1))));

  const titleOp = window2(t, 0.0, 0.5, 5.4, 0.5);
  const beforeOp = fadeIn(t, 0.3, 0.5);
  const afterOp = fadeIn(t, 0.9, 0.6);
  const arrowOp = fadeIn(t, 1.4, 0.5);
  const captionOp = fadeIn(t, 2.4, 0.6);

  return (
    <>
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 160,
        textAlign: 'center' as const, opacity: titleOp,
      }}>
        <div style={{
          fontFamily: MONO, fontSize: 13, color: MUTED,
          letterSpacing: '0.22em', textTransform: 'uppercase' as const, marginBottom: 22,
        }}>
          / The result
        </div>
        <div style={{
          fontFamily: SANS, fontSize: 84, fontWeight: 600,
          color: PRIMARY, letterSpacing: '-0.03em', lineHeight: 1.1,
        }}>
          From hours<br />
          <span style={{ color: TEAL }}>to seconds.</span>
        </div>
      </div>

      <div style={{
        position: 'absolute', left: 0, right: 0, top: 540,
        display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 100,
      }}>
        <div style={{
          textAlign: 'right' as const, opacity: beforeOp,
          transform: `translateY(${(1 - beforeOp) * 16}px)`,
        }}>
          <div style={{
            fontFamily: MONO, fontSize: 12, color: MUTED,
            letterSpacing: '0.18em', textTransform: 'uppercase' as const, marginBottom: 14,
          }}>
            {tr('anim.scale.before')}
          </div>
          <div style={{
            fontFamily: SANS, fontSize: 168, fontWeight: 600,
            color: MUTED, letterSpacing: '-0.04em', lineHeight: 0.85,
            fontVariantNumeric: 'tabular-nums',
          }}>
            {beforeMin}
          </div>
          <div style={{
            fontFamily: MONO, fontSize: 12, color: MUTED,
            letterSpacing: '0.16em', textTransform: 'uppercase' as const, marginTop: 12,
          }}>
            {tr('anim.scale.minDoc')}
          </div>
        </div>

        <div style={{
          alignSelf: 'center', marginTop: 50, opacity: arrowOp,
          textAlign: 'center' as const,
        }}>
          <div style={{ fontSize: 56, color: PRIMARY, lineHeight: 1 }}>→</div>
        </div>

        <div style={{
          textAlign: 'left' as const, opacity: afterOp,
          transform: `translateY(${(1 - afterOp) * 16}px)`,
        }}>
          <div style={{
            fontFamily: MONO, fontSize: 12, color: PRIMARY,
            letterSpacing: '0.18em', textTransform: 'uppercase' as const, marginBottom: 14,
          }}>
            {tr('anim.scale.after')}
          </div>
          <div style={{
            fontFamily: SANS, fontSize: 168, fontWeight: 600,
            color: PRIMARY, letterSpacing: '-0.04em', lineHeight: 0.85,
            fontVariantNumeric: 'tabular-nums',
          }}>
            {afterSec}
          </div>
          <div style={{
            fontFamily: MONO, fontSize: 12, color: PRIMARY,
            letterSpacing: '0.16em', textTransform: 'uppercase' as const, marginTop: 12,
          }}>
            {tr('anim.scale.secDoc')}
          </div>
        </div>
      </div>

      <div style={{
        position: 'absolute', left: 0, right: 0, top: 880,
        textAlign: 'center' as const, opacity: captionOp,
        fontFamily: SANS, fontSize: 22, color: MUTED, fontWeight: 300,
      }}>
        {tr('anim.scale.sub')}
      </div>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════
// ACT 6 — End (34–38s)
// ═══════════════════════════════════════════════════════════════
function ActEnd() {
  const { localTime: t } = useSprite();
  const { t: tr } = useI18n();
  const eyebrowOp = fadeIn(t, 0.0, 0.5);
  const titleOp = fadeIn(t, 0.3, 0.7);
  const subOp = fadeIn(t, 1.0, 0.7);

  return (
    <div style={{
      position: 'absolute', left: '50%', top: '50%',
      transform: 'translate(-50%, -50%)', textAlign: 'center' as const,
    }}>
      <div style={{
        fontFamily: MONO, fontSize: 16, color: MUTED, fontWeight: 500,
        letterSpacing: '0.26em', textTransform: 'uppercase' as const,
        marginBottom: 36, opacity: eyebrowOp,
      }}>
        {tr('anim.end.eyebrow')}
      </div>
      <div style={{
        fontFamily: BRAND, fontSize: 168, fontWeight: 800,
        color: PRIMARY, letterSpacing: '-0.04em', lineHeight: 0.92,
        opacity: titleOp, transform: `translateY(${(1 - titleOp) * 24}px)`,
      }}>
        Ollin<span style={{ color: TEAL }}>lab</span>
      </div>
      <div style={{
        marginTop: 32, fontFamily: SANS, fontSize: 26,
        fontWeight: 400, color: MUTED, opacity: subOp, letterSpacing: '-0.005em',
      }}>
        {tr('anim.end.sub')}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// HUD — Step counter + progress bar
// ═══════════════════════════════════════════════════════════════
function StepCounter({ t }: { t: number }) {
  const steps = [
    { label: 'Diagnose', start: 0, end: 8 },
    { label: 'Map', start: 8, end: 14 },
    { label: 'Optimize', start: 14, end: 20 },
    { label: 'Build', start: 20, end: 28 },
    { label: 'Scale', start: 28, end: 38 },
  ];
  const active = steps.findIndex(s => t >= s.start && t < s.end);

  return (
    <div style={{
      position: 'absolute', bottom: 80, left: 120,
      display: 'flex', flexDirection: 'column' as const, gap: 8, zIndex: 10,
    }}>
      {steps.map((s, i) => {
        const isActive = i === active;
        const isPast = i < active;
        return (
          <div key={s.label} style={{
            fontFamily: MONO, fontSize: 11,
            color: isActive ? PRIMARY : isPast ? MUTED : 'hsl(240 6% 80%)',
            letterSpacing: '0.18em', textTransform: 'uppercase' as const,
            display: 'flex', alignItems: 'center', gap: 12,
            transition: 'color 400ms cubic-bezier(0.25, 1, 0.5, 1)',
            fontWeight: isActive ? 500 : 400,
          }}>
            <span style={{
              width: isActive ? 32 : 16, height: 1,
              background: isActive ? PRIMARY : isPast ? MUTED : 'hsl(240 6% 80%)',
              transition: 'all 400ms cubic-bezier(0.25, 1, 0.5, 1)',
            }} />
            0{i + 1} · {s.label}
          </div>
        );
      })}
    </div>
  );
}

function ProgressBar({ t }: { t: number }) {
  const pct = (t / DURATION) * 100;
  return (
    <div style={{
      position: 'absolute', bottom: 56, left: 120, right: 120,
      height: 1, background: BORDER, zIndex: 10,
    }}>
      <div style={{
        position: 'absolute', left: 0, top: 0, height: 1,
        width: `${pct}%`, background: PRIMARY,
      }} />
      <div style={{
        position: 'absolute', left: `${pct}%`, top: -3, width: 1, height: 7,
        background: PRIMARY,
      }} />
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// SECTION — Auto-play stage with scale-to-fit
// ═══════════════════════════════════════════════════════════════
export function UseCasesSection() {
  const [time, setTime] = useState(0);
  const [scale, setScale] = useState(1);
  const [isMobile, setIsMobile] = useState(false);
  const [started, setStarted] = useState(false);
  const [visible, setVisible] = useState(false);
  const stageRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  // Detect mobile on mount
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Scale to fit container (desktop only)
  useEffect(() => {
    if (isMobile) return;
    const el = stageRef.current;
    if (!el) return;
    const measure = () => {
      const s = Math.min(el.clientWidth / STAGE_W, el.clientHeight / STAGE_H);
      setScale(Math.max(0.05, s));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [isMobile]);

  // IntersectionObserver to start timeline + toggle reveal
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const obs = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        if (e.isIntersecting) setStarted(true);
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Animation loop (desktop only)
  useEffect(() => {
    if (!started || isMobile) return;
    const step = (ts: number) => {
      if (lastTsRef.current == null) lastTsRef.current = ts;
      const dt = (ts - lastTsRef.current) / 1000;
      lastTsRef.current = ts;
      setTime(t => {
        let next = t + dt;
        if (next >= DURATION) next = next % DURATION;
        return next;
      });
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastTsRef.current = null;
    };
  }, [started, isMobile]);

  const ctx = useMemo(() => ({ time, duration: DURATION }), [time]);

  // Mobile: render the dedicated mobile animation via iframe
  if (isMobile) {
    return (
      <section
        ref={sectionRef}
        id="use-cases"
        className="relative overflow-hidden"
        style={{
          height: '85vh',
          background: BG,
          opacity: visible ? 1 : 0,
          transform: visible ? 'translateY(0)' : 'translateY(24px)',
          transition: 'opacity 0.7s cubic-bezier(0.25, 1, 0.5, 1), transform 0.7s cubic-bezier(0.25, 1, 0.5, 1)',
        }}
      >
        <iframe
          src="/animation-mobile.html"
          title="What We Do animation"
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            display: 'block',
            background: BG,
          }}
        />
      </section>
    );
  }

  // Desktop: original canvas-based animation
  return (
    <section
      ref={sectionRef}
      id="use-cases"
      className="relative overflow-hidden bg-background"
      style={{
        aspectRatio: `${STAGE_W} / ${STAGE_H * 0.85}`,
        maxHeight: '100vh',
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(24px)',
        transition: 'opacity 0.7s cubic-bezier(0.25, 1, 0.5, 1), transform 0.7s cubic-bezier(0.25, 1, 0.5, 1)',
      }}
    >
      <div
        ref={stageRef}
        style={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          overflow: 'hidden',
        }}
      >
        <div style={{
          width: STAGE_W, height: STAGE_H,
          background: BG,
          position: 'relative', flexShrink: 0,
          transform: `scale(${scale})`,
          transformOrigin: 'center',
          overflow: 'hidden',
        }}>
          <TimelineContext.Provider value={ctx}>
            <Sprite start={0} end={3}><ActOpen /></Sprite>
            <Sprite start={3} end={8}><ActOverload /></Sprite>
            <Sprite start={8} end={14}><ActMap /></Sprite>
            <Sprite start={14} end={20}><ActOptimize /></Sprite>
            <Sprite start={20} end={28}><ActBuild /></Sprite>
            <Sprite start={28} end={34}><ActScale /></Sprite>
            <Sprite start={34} end={38}><ActEnd /></Sprite>
          </TimelineContext.Provider>
        </div>
      </div>
    </section>
  );
}
