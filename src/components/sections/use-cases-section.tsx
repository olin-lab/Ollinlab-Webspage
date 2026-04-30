'use client';

import { useState, useEffect, useCallback, useRef, useLayoutEffect, useMemo } from 'react';
import { Reveal } from '@/components/ui/reveal';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

// ── Shared animation constants ──
const EASING = 'cubic-bezier(0.25, 1, 0.5, 1)';
const FADE = 3000;
const FADE_SLOW = 4500;
const TIMINGS = { first: 3500, second: 3500, third: 5000 };
const CARD_PAD = 28;
const ANIM_HEIGHT = 460;

// ── Tab definitions ──
const SERVICE_TABS = [
  { id: 'extract', label: 'Extract', description: 'Invoices, contracts, compliance filings — parsed and structured against your schema.' },
  { id: 'automate', label: 'Automate', description: 'Validation, routing, and exception handling governed by your business rules.' },
  { id: 'integrate', label: 'Integrate', description: 'Connected to your ERP, database, or workflow — no manual handoff.' },
];

// ═══════════════════════════════════════════════════════════════════
// EXTRACT — Document to structured data
// ═══════════════════════════════════════════════════════════════════

type DocSegment = { text: string; highlight?: boolean; fieldIdx?: number };
type DocLine = DocSegment[];
type Pos = { x: number; y: number };
type ExtractPhase = 'doc' | 'highlight' | 'table';

const b = (text: string): DocSegment => ({ text });
const h = (text: string, fieldIdx: number): DocSegment => ({ text, highlight: true, fieldIdx });

const ROW_H = 40;
const TABLE_TOP = 32;

const invoiceDocLines: DocLine[] = [
  [b('Folio: '), h('F-2024-0847', 0), b(' | Date: 2024-11-15T14:32:00 | Series: A | Type: Revenue | Currency: MXN | Exchange rate: 1.0000 | Version: 4.0')],
  [b('Issuer: '), h('Distribuidora del Norte SA de CV', 2), b('          Place of issue: 64000, Monterrey, Nuevo Leon, Mexico')],
  [b('Issuer Tax ID: '), h('DNO150312AB9', 1), b(' | Tax regime: 601 General Corporate Tax          CSD No.: 30001000000400002434')],
  [b('Recipient: Agricola del Pacifico SA de CV          CFDI Use: G03 General expenses          Address: ZIP 80000')],
  [b('Recipient Tax ID: APA190823KL5 | Recipient regime: 0610 Agricultural, Livestock, Forestry and Fishing')],
  [],
  [b('LINE ITEMS                                   SAT Code       Unit code      Quantity     Unit price      Amount')],
  [b('1 | NPK Fertilizer 20-20-20                  10191509       KGM            500          $185.00         $92,500.00')],
  [b('2 | Drip irrigation system                    21102001       H87            1            $68,300.00      $68,300.00')],
  [b('3 | Hybrid corn seed H-318                    10151802       KGM            200          $245.00         $49,000.00')],
  [b('4 | Agronomic technical consulting            80111600       E48            1            $21,000.00      $21,000.00')],
  [],
  [b('Subtotal: '), h('$230,800.00', 4), b(' | VAT transferred (16%): '), h('$36,928.00', 5), b('          Taxable base: $230,800.00          VAT rate: 0.160000')],
  [b('ISR Withheld: '), h('-$2,885.00', 6), b(' | Total: '), h('$264,843.00', 7), b('          Withholding rate: 0.012500          Discounts: $0.00')],
  [b('Payment method: '), h('Electronic transfer', 8), b(' | Payment form: 03 | Terms: 30-day credit | Account: ****7741')],
  [b('Digital seal: ||4.0|F-2024-0847|2024-11-15T14:32:00|01|30001000|264843.00|MXN|DNO150312AB9|APA190823KL5|...||')],
];

const invoiceFields = [
  { label: 'Invoice', value: 'F-2024-0847' },
  { label: 'Issuer RFC', value: 'DNO-150312-AB9' },
  { label: 'Issuer', value: 'Distribuidora del Norte S.A. de C.V.' },
  { label: 'Line Items', value: '4' },
  { label: 'Subtotal', value: '$230,800.00' },
  { label: 'IVA 16%', value: '$36,928.00' },
  { label: 'ISR Ret.', value: '-$2,885.00' },
  { label: 'Total', value: '$264,843.00' },
  { label: 'Payment', value: 'Electronic transfer' },
];

function ExtractAnimation() {
  const [phase, setPhase] = useState<ExtractPhase>('doc');
  const [measureCount, setMeasureCount] = useState(0);
  const [resizeKey, setResizeKey] = useState(0);
  const [crossfading, setCrossfading] = useState(false);
  const animRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const hasPlayedRef = useRef(false);
  const skipTransitionRef = useRef(false);
  const docPositions = useRef<Map<number, Pos>>(new Map());
  const tablePositions = useRef<Map<number, Pos>>(new Map());

  useLayoutEffect(() => {
    const container = animRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const marks = container.querySelectorAll<HTMLElement>('[data-field-idx]');
    const seen = new Set<number>();
    const docMap = new Map<number, Pos>();
    const tableMap = new Map<number, Pos>();
    const sorted: { idx: number; mark: HTMLElement }[] = [];
    marks.forEach((mark) => {
      const idx = Number(mark.dataset.fieldIdx);
      if (!seen.has(idx)) { seen.add(idx); sorted.push({ idx, mark }); }
    });
    sorted.sort((a, sv) => a.idx - sv.idx);
    sorted.forEach((item, row) => {
      const markRect = item.mark.getBoundingClientRect();
      docMap.set(item.idx, { x: markRect.left - rect.left, y: markRect.top - rect.top });
      tableMap.set(item.idx, { x: rect.width - CARD_PAD - (markRect.width * 1.3) - 16, y: CARD_PAD + TABLE_TOP + row * ROW_H });
    });
    docPositions.current = docMap;
    tablePositions.current = tableMap;
    setMeasureCount((c) => c + 1);
  }, [resizeKey]);

  useEffect(() => {
    const container = animRef.current;
    if (!container) return;
    let first = true;
    let timeout: ReturnType<typeof setTimeout>;
    const observer = new ResizeObserver(() => {
      if (first) { first = false; return; }
      clearTimeout(timeout);
      timeout = setTimeout(() => setResizeKey((k) => k + 1), 150);
    });
    observer.observe(container);
    return () => { observer.disconnect(); clearTimeout(timeout); };
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  const runSequence = useCallback((fromTable = false) => {
    clearTimers();
    if (fromTable) { skipTransitionRef.current = true; setCrossfading(true); }
    setPhase('doc');
    if (fromTable) {
      requestAnimationFrame(() => { requestAnimationFrame(() => { skipTransitionRef.current = false; }); });
    }
    const timers = [
      setTimeout(() => setPhase('highlight'), TIMINGS.first),
      setTimeout(() => setPhase('table'), TIMINGS.first + TIMINGS.second),
      setTimeout(() => runSequence(true), TIMINGS.first + TIMINGS.second + TIMINGS.third),
    ];
    if (fromTable) { timers.push(setTimeout(() => setCrossfading(false), TIMINGS.first - 300)); }
    timersRef.current = timers;
  }, [clearTimers]);

  useEffect(() => {
    const el = animRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      hasPlayedRef.current = true; setPhase('table'); return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasPlayedRef.current) {
          hasPlayedRef.current = true; runSequence(); observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [runSequence]);

  useEffect(() => () => { timersRef.current.forEach(clearTimeout); timersRef.current = []; }, []);

  const isTable = phase === 'table';

  const valueIndices = useMemo(() => {
    const indices: number[] = [];
    const seen = new Set<number>();
    invoiceDocLines.forEach((line) =>
      line.forEach((seg) => {
        if (seg.highlight && seg.fieldIdx !== undefined && !seen.has(seg.fieldIdx)) {
          seen.add(seg.fieldIdx); indices.push(seg.fieldIdx);
        }
      })
    );
    indices.sort((a, sv) => a - sv);
    return indices;
  }, []);

  return (
    <div ref={animRef} className="relative max-w-3xl ml-auto" style={{ height: ANIM_HEIGHT }}>
      {/* LAYER 1: DOCUMENT CHROME */}
      <div
        className="absolute inset-0"
        style={{ opacity: isTable ? 0 : 1, transition: `opacity ${FADE_SLOW}ms ${EASING}`, pointerEvents: isTable ? 'none' : 'auto' }}
      >
        <div className="relative">
          <div className="rounded-sm bg-card p-7 shadow-2xl shadow-foreground/5 overflow-hidden">
            <p className="text-[10px] md:text-[11px] font-code text-primary/70 font-medium mb-5">
              CFDI — DIGITAL FISCAL RECEIPT
            </p>
            <div
              className="space-y-[6px]"
              style={{
                color: 'hsl(var(--foreground) / 0.45)',
                filter: phase === 'highlight' ? 'blur(1.2px)' : 'none',
                opacity: phase === 'highlight' ? 0.15 : 1,
                transition: `filter ${FADE}ms ease-out, opacity ${FADE}ms ease-out`,
              }}
            >
              {invoiceDocLines.map((line, i) => (
                <p key={i} className={`text-[8px] md:text-[9.5px] font-code leading-relaxed ${line.length === 0 ? 'h-3' : ''}`}>
                  {line.map((seg, j) =>
                    seg.highlight ? (
                      <mark
                        key={j}
                        data-field-idx={seg.fieldIdx}
                        className="rounded-[2px] px-[3px] py-[1px] font-medium"
                        style={{
                          backgroundColor: 'transparent',
                          opacity: phase === 'doc' || crossfading ? 1 : 0,
                          transition: 'opacity 300ms ease',
                          color: 'hsl(var(--foreground) / 0.9)',
                        }}
                      >
                        {seg.text}
                      </mark>
                    ) : (
                      <span key={j}>{seg.text}</span>
                    )
                  )}
                </p>
              ))}
            </div>
          </div>
          <div className="absolute inset-0 rounded-sm bg-muted -z-10" style={{ transform: 'rotate(0.8deg) translate(5px, 7px)' }} />
          <div className="absolute inset-0 rounded-sm bg-muted/50 -z-20" style={{ transform: 'rotate(2.2deg) translate(10px, 12px)' }} />
        </div>
        <p
          className="font-code text-[10px] text-muted-foreground uppercase tracking-widest mt-5 text-center"
          style={{ opacity: phase === 'doc' || phase === 'highlight' ? 1 : 0, transition: `opacity ${FADE}ms ease-out` }}
        >
          {phase === 'doc' ? 'Reading document...' : phase === 'highlight' ? 'Extracting data...' : '\u00A0'}
        </p>
      </div>

      {/* LAYER 2: VALUE SPANS */}
      {measureCount > 0 && valueIndices.map((fieldIdx) => {
        const docPos = docPositions.current.get(fieldIdx);
        const tablePos = tablePositions.current.get(fieldIdx);
        if (!docPos || !tablePos) return null;
        const dx = tablePos.x - docPos.x;
        const dy = tablePos.y - docPos.y;
        let rawText = '';
        for (const line of invoiceDocLines) {
          for (const seg of line) { if (seg.fieldIdx === fieldIdx && seg.highlight) { rawText = seg.text; break; } }
          if (rawText) break;
        }
        return (
          <span
            key={fieldIdx}
            className="absolute font-code text-[9.5px] font-medium rounded-[2px] px-[3px] py-[1px] whitespace-nowrap will-change-transform z-10"
            style={{
              left: docPos.x,
              top: docPos.y,
              transform: isTable
                ? `translate(${dx}px, ${dy}px) scale(1.3)`
                : phase === 'highlight' ? 'scale(1.3)' : 'translate(0, 0) scale(1)',
              transformOrigin: 'left center',
              opacity: crossfading || phase === 'doc' ? 0 : 1,
              color: isTable ? 'hsl(var(--foreground))' : 'hsl(var(--foreground) / 0.9)',
              transition: skipTransitionRef.current
                ? 'none'
                : `transform ${FADE}ms ${EASING}, color ${FADE}ms ease, opacity 300ms ease`,
            }}
          >
            {rawText}
          </span>
        );
      })}

      {/* LAYER 3: TABLE CHROME */}
      <div
        className="absolute left-0 right-0 top-0 pointer-events-none rounded-sm bg-card shadow-2xl shadow-foreground/5"
        style={{
          height: CARD_PAD * 2 + TABLE_TOP + valueIndices.length * ROW_H,
          opacity: isTable ? 1 : 0,
          transition: `opacity ${FADE_SLOW}ms ${EASING}`,
        }}
      >
        <div className="relative flex items-baseline justify-between" style={{ height: CARD_PAD + TABLE_TOP, padding: `${CARD_PAD}px ${CARD_PAD}px 0` }}>
          <p className="font-code text-[10px] tracking-widest uppercase text-muted-foreground">Structured output</p>
          <p className="font-code text-[10px] text-muted-foreground">{valueIndices.length} fields extracted</p>
        </div>
        {valueIndices.map((fieldIdx, row) => {
          const field = invoiceFields[fieldIdx];
          const tPos = tablePositions.current.get(fieldIdx);
          if (!field) return null;
          let rawText = '';
          if (crossfading) {
            for (const line of invoiceDocLines) {
              for (const seg of line) { if (seg.fieldIdx === fieldIdx && seg.highlight) { rawText = seg.text; break; } }
              if (rawText) break;
            }
          }
          return (
            <div key={fieldIdx}>
              <span className="absolute font-code text-xs text-muted-foreground whitespace-nowrap" style={{ left: CARD_PAD, top: CARD_PAD + TABLE_TOP + row * ROW_H + 2 }}>
                {field.label}
              </span>
              {crossfading && tPos && (
                <span
                  className="absolute font-code text-[9.5px] font-medium rounded-[2px] px-[3px] py-[1px] whitespace-nowrap"
                  style={{ left: tPos.x, top: tPos.y, transform: 'scale(1.3)', transformOrigin: 'left center', color: 'hsl(var(--foreground))' }}
                >
                  {rawText}
                </span>
              )}
              <span className="absolute border-b border-border" style={{ left: CARD_PAD, right: CARD_PAD, top: CARD_PAD + TABLE_TOP + row * ROW_H + 28 }} />
            </div>
          );
        })}
      </div>

      <table className="sr-only">
        <caption>Extracted data from CFDI Digital Fiscal Receipt</caption>
        <thead><tr><th scope="col">Field</th><th scope="col">Value</th></tr></thead>
        <tbody>{invoiceFields.map((f, i) => (<tr key={i}><td>{f.label}</td><td>{f.value}</td></tr>))}</tbody>
      </table>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// AUTOMATE — Bottleneck Dissolve
// ═══════════════════════════════════════════════════════════════════

type AutomatePhase = 'map' | 'identify' | 'automate';

const processSteps = [
  { id: 'receive', label: '01  RECEIVE_DOCUMENT', isBottleneck: false },
  { id: 'manual', label: '02  MANUAL_DATA_ENTRY', isBottleneck: true },
  { id: 'crosscheck', label: '03  CROSS_CHECK_RECORDS', isBottleneck: true },
  { id: 'approve', label: '04  MANAGER_APPROVAL', isBottleneck: true },
  { id: 'schedule', label: '05  SCHEDULE_PAYMENT', isBottleneck: false },
  { id: 'archive', label: '06  ARCHIVE_RECORD', isBottleneck: false },
];

const STEP_ROW_H = 48;
const BOTTLENECK_COUNT = processSteps.filter(s => s.isBottleneck).length;

function AutomateAnimation() {
  const [phase, setPhase] = useState<AutomatePhase>('map');
  const animRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const hasPlayedRef = useRef(false);
  const skipTransitionRef = useRef(false);
  const [crossfading, setCrossfading] = useState(false);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  const runSequence = useCallback((fromEnd = false) => {
    clearTimers();
    if (fromEnd) { skipTransitionRef.current = true; setCrossfading(true); }
    setPhase('map');
    if (fromEnd) {
      requestAnimationFrame(() => { requestAnimationFrame(() => { skipTransitionRef.current = false; }); });
    }
    const timers = [
      setTimeout(() => setPhase('identify'), TIMINGS.first),
      setTimeout(() => setPhase('automate'), TIMINGS.first + TIMINGS.second),
      setTimeout(() => runSequence(true), TIMINGS.first + TIMINGS.second + TIMINGS.third),
    ];
    if (fromEnd) { timers.push(setTimeout(() => setCrossfading(false), TIMINGS.first - 300)); }
    timersRef.current = timers;
  }, [clearTimers]);

  useEffect(() => {
    const el = animRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      hasPlayedRef.current = true; setPhase('automate'); return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasPlayedRef.current) {
          hasPlayedRef.current = true; runSequence(); observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => { observer.disconnect(); clearTimers(); };
  }, [runSequence, clearTimers]);

  const isAutomate = phase === 'automate';

  return (
    <div ref={animRef} className="relative max-w-3xl ml-auto" style={{ height: ANIM_HEIGHT }}>
      <div className="relative">
        <div className="rounded-sm bg-card p-7 shadow-2xl shadow-foreground/5 overflow-hidden">
          <p className="text-[10px] md:text-[11px] font-code text-primary/70 font-medium mb-5">
            WORKFLOW — ACCOUNTS PAYABLE
          </p>
          <div>
            {processSteps.map((step, i) => {
              const bottlenecksAbove = processSteps.slice(0, i).filter(s => s.isBottleneck).length;
              return (
                <div
                  key={step.id}
                  style={{
                    height: STEP_ROW_H,
                    transform: isAutomate && !step.isBottleneck
                      ? `translateY(-${bottlenecksAbove * STEP_ROW_H}px)`
                      : 'translateY(0)',
                    opacity: isAutomate && step.isBottleneck ? 0 : 1,
                    transition: skipTransitionRef.current
                      ? 'none'
                      : `transform ${FADE}ms ${EASING}, opacity ${FADE}ms ${EASING}`,
                  }}
                >
                  <div
                    className="flex items-center h-full border-b border-border"
                    style={{
                      filter: phase === 'identify' && !step.isBottleneck ? 'blur(1.2px)' : 'none',
                      opacity: phase === 'identify' && !step.isBottleneck ? 0.15 : 1,
                      transition: `filter ${FADE}ms ease-out, opacity ${FADE}ms ease-out`,
                    }}
                  >
                    <span
                      className="font-code text-[9.5px] md:text-[11px] font-medium whitespace-nowrap"
                      style={{
                        color: phase === 'identify' && step.isBottleneck
                          ? 'hsl(var(--foreground) / 0.9)'
                          : 'hsl(var(--foreground) / 0.45)',
                        transition: `color ${FADE}ms ease-out`,
                      }}
                    >
                      {step.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="absolute inset-0 rounded-sm bg-muted -z-10" style={{ transform: 'rotate(0.8deg) translate(5px, 7px)' }} />
        <div className="absolute inset-0 rounded-sm bg-muted/50 -z-20" style={{ transform: 'rotate(2.2deg) translate(10px, 12px)' }} />
      </div>

      <p
        className="font-code text-[10px] text-muted-foreground uppercase tracking-widest mt-5 text-center"
        style={{
          opacity: crossfading ? 0 : 1,
          transition: crossfading ? 'none' : 'opacity 0.3s ease-out',
        }}
      >
        {phase === 'map' ? 'Mapping workflow...' : phase === 'identify' ? 'Identifying bottlenecks...' : `${BOTTLENECK_COUNT} steps automated`}
      </p>

      <table className="sr-only">
        <caption>Workflow automation: Accounts Payable</caption>
        <thead><tr><th scope="col">Step</th><th scope="col">Status</th></tr></thead>
        <tbody>
          {processSteps.map((s, i) => (
            <tr key={i}><td>{s.label}</td><td>{s.isBottleneck ? 'Automated' : 'Kept'}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// INTEGRATE — Blueprint Reveal
// ═══════════════════════════════════════════════════════════════════

type IntegratePhase = 'components' | 'connect' | 'system';

const blueprintLines = [
  { text: 'system: invoice_pipeline', isModule: false },
  { text: 'version: 2.1.0', isModule: false },
  { text: '', isEmpty: true },
  { text: 'modules:', isModule: false },
  { text: '  ingestion     document_upload \u2192 format_detect', isModule: true },
  { text: '  extraction    schema_extract \u2192 field_validate', isModule: true },
  { text: '  validation    cross_check \u2192 rule_engine', isModule: true },
  { text: '  output        structured_json \u2192 api_gateway', isModule: true },
  { text: '  monitoring    audit_log \u2192 error_handler', isModule: true },
  { text: '', isEmpty: true },
  { text: 'endpoints:', isModule: false },
  { text: '  POST /api/v1/process    \u2192 ingestion', isModule: true },
  { text: '  GET  /api/v1/status     \u2192 monitoring', isModule: true },
  { text: '  GET  /api/v1/output     \u2192 output', isModule: true },
];

const MODULE_COUNT = 5;
const ENDPOINT_COUNT = 3;
const LINE_STAGGER = 150;

function IntegrateAnimation() {
  const [phase, setPhase] = useState<IntegratePhase>('components');
  const [visibleLines, setVisibleLines] = useState(0);
  const animRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const hasPlayedRef = useRef(false);
  const skipTransitionRef = useRef(false);
  const [crossfading, setCrossfading] = useState(false);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  const runSequence = useCallback((fromEnd = false) => {
    clearTimers();
    if (fromEnd) { skipTransitionRef.current = true; setCrossfading(true); }
    setPhase('components');
    setVisibleLines(0);
    if (fromEnd) {
      requestAnimationFrame(() => { requestAnimationFrame(() => { skipTransitionRef.current = false; }); });
    }

    const staggerEnd = 200 + blueprintLines.length * LINE_STAGGER;
    const phase2Start = staggerEnd + 1200;
    const phase3Start = phase2Start + TIMINGS.second;
    const loopStart = phase3Start + TIMINGS.third;

    const lineTimers = blueprintLines.map((_, i) =>
      setTimeout(() => setVisibleLines(i + 1), 200 + i * LINE_STAGGER)
    );
    const phaseTimers = [
      setTimeout(() => setPhase('connect'), phase2Start),
      setTimeout(() => setPhase('system'), phase3Start),
      setTimeout(() => runSequence(true), loopStart),
    ];
    if (fromEnd) {
      phaseTimers.push(setTimeout(() => setCrossfading(false), phase2Start - 300));
    }

    timersRef.current = [...lineTimers, ...phaseTimers];
  }, [clearTimers]);

  useEffect(() => {
    const el = animRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      hasPlayedRef.current = true; setPhase('system'); setVisibleLines(blueprintLines.length); return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasPlayedRef.current) {
          hasPlayedRef.current = true; runSequence(); observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => { observer.disconnect(); clearTimers(); };
  }, [runSequence, clearTimers]);

  const isSystem = phase === 'system';
  const isConnect = phase === 'connect';

  return (
    <div ref={animRef} className="relative max-w-3xl ml-auto" style={{ height: ANIM_HEIGHT }}>
      <div className="relative">
        <div className="rounded-sm bg-card p-7 shadow-2xl shadow-foreground/5 overflow-hidden">
          <p className="text-[10px] md:text-[11px] font-code text-primary/70 font-medium mb-5">
            SYSTEM BLUEPRINT
          </p>
          <div className="space-y-[6px]">
            {blueprintLines.map((line, i) => (
              <p
                key={i}
                className={`text-[8px] md:text-[9.5px] font-code leading-relaxed whitespace-pre ${line.isEmpty ? 'h-3' : ''}`}
                style={{
                  opacity: i < visibleLines ? 1 : 0,
                  transform: i < visibleLines ? 'translateY(0)' : 'translateY(12px)',
                  transition: skipTransitionRef.current
                    ? 'none'
                    : `opacity 0.4s ${EASING}, transform 0.4s ${EASING}, color ${FADE}ms ease-out, filter ${FADE}ms ease-out`,
                  color: (isConnect || isSystem)
                    ? line.isModule
                      ? 'hsl(var(--foreground) / 0.9)'
                      : 'hsl(var(--foreground) / 0.2)'
                    : 'hsl(var(--foreground) / 0.45)',
                  filter: (isConnect || isSystem) && !line.isModule && !line.isEmpty && line.text
                    ? 'blur(1.2px)'
                    : 'none',
                }}
              >
                {line.text || '\u00A0'}
              </p>
            ))}
          </div>

          <div
            className="mt-6 pt-4 border-t border-border"
            style={{
              opacity: isSystem ? 1 : 0,
              transform: isSystem ? 'translateY(0)' : 'translateY(8px)',
              transition: skipTransitionRef.current
                ? 'none'
                : `opacity ${FADE}ms ${EASING}, transform ${FADE}ms ${EASING}`,
            }}
          >
            <p className="font-code text-[9.5px] md:text-[11px] font-medium text-foreground">
              {MODULE_COUNT} modules &middot; {ENDPOINT_COUNT} endpoints &middot; 1 system
            </p>
          </div>
        </div>
        <div className="absolute inset-0 rounded-sm bg-muted -z-10" style={{ transform: 'rotate(0.8deg) translate(5px, 7px)' }} />
        <div className="absolute inset-0 rounded-sm bg-muted/50 -z-20" style={{ transform: 'rotate(2.2deg) translate(10px, 12px)' }} />
      </div>

      <p
        className="font-code text-[10px] text-muted-foreground uppercase tracking-widest mt-5 text-center"
        style={{
          opacity: crossfading ? 0 : 1,
          transition: crossfading ? 'none' : 'opacity 0.3s ease-out',
        }}
      >
        {phase === 'components' ? 'Loading modules...' : phase === 'connect' ? 'Connecting modules...' : `${MODULE_COUNT} modules configured`}
      </p>

      <table className="sr-only">
        <caption>System architecture: Invoice Pipeline</caption>
        <thead><tr><th scope="col">Module</th><th scope="col">Status</th></tr></thead>
        <tbody>
          {blueprintLines.filter(l => l.isModule).map((l, i) => (
            <tr key={i}><td>{l.text.trim()}</td><td>Active</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// SECTION WRAPPER WITH TABS
// ═══════════════════════════════════════════════════════════════════

export function UseCasesSection() {
  const [activeTab, setActiveTab] = useState('extract');
  const activeService = SERVICE_TABS.find(t => t.id === activeTab)!;

  return (
    <section
      id="use-cases"
      className="relative pt-16 md:pt-24 pb-0 overflow-hidden bg-background text-foreground"
    >
      <div className="absolute left-0 right-0 bottom-0 pointer-events-none" style={{ top: '35%' }} aria-hidden="true">
        <img
          src="/images/typo-flow-whatwedo-pink.png"
          alt=""
          className="absolute inset-0 w-full h-full object-cover object-left"
        />
        <div className="absolute inset-0 bg-[linear-gradient(to_left,hsl(var(--background))_25%,transparent_50%)]" />
      </div>
      <div className="relative container mx-auto px-4">
        <Reveal>
          <h2 className="font-headline text-display font-extrabold tracking-tight text-foreground">
            What We Do
          </h2>
          <p className="mt-6 text-base text-muted-foreground max-w-[52ch] leading-relaxed">
            We build AI systems that read your documents, enforce your rules, and run without supervision.
          </p>
        </Reveal>

        <Reveal delay={100}>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-12 md:mt-16">
            <TabsList className="bg-transparent h-auto rounded-none p-0 w-auto inline-flex gap-0">
              {SERVICE_TABS.map((tab) => (
                <TabsTrigger
                  key={tab.id}
                  value={tab.id}
                  className="font-code text-xs uppercase tracking-widest px-4 py-2 rounded-none bg-transparent shadow-none data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:text-foreground data-[state=inactive]:text-muted-foreground border-b-2 border-transparent data-[state=active]:border-foreground transition-colors"
                >
                  {tab.label}
                </TabsTrigger>
              ))}
            </TabsList>

            <p className="text-sm text-muted-foreground mt-6 mb-8 max-w-[52ch]">
              {activeService.description}
            </p>

            <TabsContent value="extract" className="mt-0 animate-fadeInQuick">
              <ExtractAnimation />
            </TabsContent>
            <TabsContent value="automate" className="mt-0 animate-fadeInQuick">
              <AutomateAnimation />
            </TabsContent>
            <TabsContent value="integrate" className="mt-0 animate-fadeInQuick">
              <IntegrateAnimation />
            </TabsContent>
          </Tabs>
        </Reveal>
      </div>
    </section>
  );
}
