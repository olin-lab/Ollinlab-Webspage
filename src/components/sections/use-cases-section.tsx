'use client';

import { useState, useEffect, useCallback, useRef, useLayoutEffect, useMemo } from 'react';
import { Reveal } from '@/components/ui/reveal';

type ExtractedField = {
  label: string;
  value: string;
};

type DocSegment = { text: string; highlight?: boolean; fieldIdx?: number };
type DocLine = DocSegment[];

type UseCase = {
  id: string;
  tab: string;
  description: string;
  docTitle: string;
  docLines: DocLine[];
  fields: ExtractedField[];
};

const b = (text: string): DocSegment => ({ text });
const h = (text: string, fieldIdx: number): DocSegment => ({ text, highlight: true, fieldIdx });

const invoiceData: UseCase = {
  id: 'invoices',
  tab: 'Invoices',
  description:
    'Line items, taxes, and retentions extracted and cross-checked against your fiscal rules.',
  docTitle: 'CFDI — COMPROBANTE FISCAL DIGITAL',
  docLines: [
    [b('Folio: '), h('F-2024-0847', 0), b(' | Fecha: 2024-11-15T14:32:00 | Serie: A | Tipo: Ingreso | Moneda: MXN | Tipo cambio: 1.0000 | Version: 4.0')],
    [b('Emisor: '), h('Distribuidora del Norte SA de CV', 2), b('          Lugar de expedicion: 64000, Monterrey, Nuevo Leon, Mexico')],
    [b('RFC Emisor: '), h('DNO150312AB9', 1), b(' | Regimen fiscal: 601 General de Ley Personas Morales          No. CSD: 30001000000400002434')],
    [b('Receptor: Agricola del Pacifico SA de CV          Uso CFDI: G03 Gastos en general          Domicilio: CP 80000')],
    [b('RFC Receptor: APA190823KL5 | Regimen receptor: 0610 Actividades Agricolas, Ganaderas, Silvicolas y Pesqueras')],
    [],
    [b('CONCEPTOS                                    Clave SAT      Clave unidad   Cantidad     P.Unitario      Importe')],
    [b('1 | Fertilizante NPK 20-20-20                10191509       KGM            500          $185.00         $92,500.00')],
    [b('2 | Sistema de riego por goteo                21102001       H87            1            $68,300.00      $68,300.00')],
    [b('3 | Semilla hibrida maiz H-318                10151802       KGM            200          $245.00         $49,000.00')],
    [b('4 | Asesoria tecnica agronomica               80111600       E48            1            $21,000.00      $21,000.00')],
    [],
    [b('Subtotal: '), h('$230,800.00', 4), b(' | IVA Trasladado (16%): '), h('$36,928.00', 5), b('          Base gravable: $230,800.00          Tasa IVA: 0.160000')],
    [b('ISR Retenido: '), h('-$2,885.00', 6), b(' | Total: '), h('$264,843.00', 7), b('          Tasa retencion: 0.012500          Descuentos: $0.00')],
    [b('Metodo de pago: '), h('Transferencia electronica', 8), b(' | Forma de pago: 03 | Condiciones: Credito 30 dias | Cuenta: ****7741')],
    [b('Sello digital: ||4.0|F-2024-0847|2024-11-15T14:32:00|01|30001000|264843.00|MXN|DNO150312AB9|APA190823KL5|...||')],
  ],
  fields: [
    { label: 'Invoice', value: 'F-2024-0847' },
    { label: 'Issuer RFC', value: 'DNO-150312-AB9' },
    { label: 'Issuer', value: 'Distribuidora del Norte S.A. de C.V.' },
    { label: 'Line Items', value: '4' },
    { label: 'Subtotal', value: '$230,800.00' },
    { label: 'IVA 16%', value: '$36,928.00' },
    { label: 'ISR Ret.', value: '-$2,885.00' },
    { label: 'Total', value: '$264,843.00' },
    { label: 'Payment', value: 'Electronic transfer' },
  ],
};

// ── Animation config ──
type Phase = 'doc' | 'highlight' | 'table';
const FADE = 3000;
const FADE_SLOW = 4500;
const TIMINGS = { doc: 3500, highlight: 3500, table: 5000 };
const ROW_H = 40;
const TABLE_TOP = 32;

type Pos = { x: number; y: number };

export function UseCasesSection() {
  const [phase, setPhase] = useState<Phase>('doc');
  const [measureCount, setMeasureCount] = useState(0);
  const [resizeKey, setResizeKey] = useState(0);
  const [crossfading, setCrossfading] = useState(false);
  const animRef = useRef<HTMLDivElement>(null);
  const timersRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const hasPlayedRef = useRef(false);
  const skipTransitionRef = useRef(false);
  const docPositions = useRef<Map<number, Pos>>(new Map());
  const tablePositions = useRef<Map<number, Pos>>(new Map());
  const uc = invoiceData;

  // ── Measure mark positions from the document layout ──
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
      if (!seen.has(idx)) {
        seen.add(idx);
        sorted.push({ idx, mark });
      }
    });
    sorted.sort((a, b) => a.idx - b.idx);

    sorted.forEach((item, row) => {
      const markRect = item.mark.getBoundingClientRect();
      docMap.set(item.idx, {
        x: markRect.left - rect.left,
        y: markRect.top - rect.top,
      });
      tableMap.set(item.idx, {
        x: rect.width - (markRect.width * 1.3) - 16,
        y: TABLE_TOP + row * ROW_H,
      });
    });

    docPositions.current = docMap;
    tablePositions.current = tableMap;
    setMeasureCount((c) => c + 1);
  }, [resizeKey]);

  // ── ResizeObserver for remeasurement ──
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
    return () => {
      observer.disconnect();
      clearTimeout(timeout);
    };
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
  }, []);

  const runSequence = useCallback((fromTable = false) => {
    clearTimers();

    if (fromTable) {
      skipTransitionRef.current = true;
      setCrossfading(true);
    }
    setPhase('doc');
    if (fromTable) {
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          skipTransitionRef.current = false;
        });
      });
    }

    const timers = [
      setTimeout(() => setPhase('highlight'), TIMINGS.doc),
      setTimeout(() => setPhase('table'), TIMINGS.doc + TIMINGS.highlight),
      setTimeout(() => runSequence(true), TIMINGS.doc + TIMINGS.highlight + TIMINGS.table),
    ];
    if (fromTable) {
      // End crossfade before highlight starts — persistent values take over
      timers.push(setTimeout(() => setCrossfading(false), TIMINGS.doc - 300));
    }
    timersRef.current = timers;
  }, [clearTimers]);

  // Trigger on scroll
  useEffect(() => {
    const el = animRef.current;
    if (!el) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      hasPlayedRef.current = true;
      setPhase('table');
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasPlayedRef.current) {
          hasPlayedRef.current = true;
          runSequence();
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [runSequence]);

  // Cleanup
  useEffect(() => {
    return () => {
      timersRef.current.forEach(clearTimeout);
      timersRef.current = [];
    };
  }, []);

  const isTable = phase === 'table';

  const valueIndices = useMemo(() => {
    const indices: number[] = [];
    const seen = new Set<number>();
    uc.docLines.forEach((line) =>
      line.forEach((seg) => {
        if (seg.highlight && seg.fieldIdx !== undefined && !seen.has(seg.fieldIdx)) {
          seen.add(seg.fieldIdx);
          indices.push(seg.fieldIdx);
        }
      })
    );
    indices.sort((a, b) => a - b);
    return indices;
  }, [uc]);

  return (
    <section
      id="use-cases"
      className="py-16 md:py-24 overflow-hidden bg-background text-foreground"
    >
      <div className="container mx-auto px-4">
        <Reveal>
          <h2 className="font-headline text-display font-extrabold tracking-tight text-foreground">
            What We Do
          </h2>
          <p className="mt-6 text-base text-muted-foreground max-w-[52ch] leading-relaxed">
            Your documents are messy. Ours aren't. We turn unstructured paperwork into verified, structured data.
          </p>
        </Reveal>

        <Reveal delay={100}>
          <div className="mt-12 md:mt-16">
            <div>

              {/* Animation container */}
              <div ref={animRef} className="relative max-w-3xl mx-auto" style={{ height: 460 }}>

                {/* ── LAYER 1: DOCUMENT CHROME ── */}
                <div
                  className="absolute inset-0"
                  style={{
                    opacity: isTable ? 0 : 1,
                    transition: `opacity ${FADE_SLOW}ms cubic-bezier(0.25, 1, 0.5, 1)`,
                    pointerEvents: isTable ? 'none' : 'auto',
                  }}
                >
                  <div className="relative">
                    <div className="rounded-sm bg-card p-5 md:p-7 shadow-2xl shadow-foreground/5">
                      <p className="text-[10px] md:text-[11px] font-code text-primary/70 font-medium mb-5">
                        {uc.docTitle}
                      </p>
                      {/* Container-level blur instead of per-span */}
                      <div
                        className="space-y-[6px]"
                        style={{
                          color: `hsl(var(--foreground) / 0.45)`,
                          filter: phase === 'highlight' ? 'blur(1.2px)' : 'none',
                          opacity: phase === 'highlight' ? 0.15 : 1,
                          transition: `filter ${FADE}ms ease-out, opacity ${FADE}ms ease-out`,
                        }}
                      >
                        {uc.docLines.map((line, i) => (
                          <p key={i} className={`text-[8px] md:text-[9.5px] font-code leading-relaxed ${line.length === 0 ? 'h-3' : ''}`}>
                            {line.map((seg, j) =>
                              seg.highlight ? (
                                <mark
                                  key={j}
                                  data-field-idx={seg.fieldIdx}
                                  className="rounded-[2px] px-[3px] py-[1px] font-medium"
                                  style={{
                                    backgroundColor: 'transparent',
                                    visibility: crossfading ? 'visible' : 'hidden',
                                    color: crossfading ? 'hsl(var(--foreground) / 0.9)' : 'inherit',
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
                    {/* Pages behind */}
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
                      opacity: phase === 'doc' ? 1 : phase === 'highlight' ? 1 : 0,
                      transition: `opacity ${FADE}ms ease-out`,
                    }}
                  >
                    {phase === 'doc' ? 'Reading document...' : phase === 'highlight' ? 'Extracting data...' : '\u00A0'}
                  </p>
                </div>

                {/* ── LAYER 2: VALUE SPANS (persistent, morph between positions) ── */}
                {measureCount > 0 && valueIndices.map((fieldIdx) => {
                  const docPos = docPositions.current.get(fieldIdx);
                  const tablePos = tablePositions.current.get(fieldIdx);
                  if (!docPos || !tablePos) return null;

                  const dx = tablePos.x - docPos.x;
                  const dy = tablePos.y - docPos.y;

                  let rawText = '';
                  for (const line of uc.docLines) {
                    for (const seg of line) {
                      if (seg.fieldIdx === fieldIdx && seg.highlight) {
                        rawText = seg.text;
                        break;
                      }
                    }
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
                          : phase === 'highlight'
                            ? 'scale(1.3)'
                            : 'translate(0, 0) scale(1)',
                        transformOrigin: 'left center',
                        opacity: crossfading ? 0 : 1,
                        color: isTable
                          ? 'hsl(var(--foreground))'
                          : 'hsl(var(--foreground) / 0.9)',
                        transition: skipTransitionRef.current
                          ? 'none'
                          : `transform ${FADE}ms cubic-bezier(0.25, 1, 0.5, 1), color ${FADE}ms ease`,
                      }}
                    >
                      {rawText}
                    </span>
                  );
                })}

                {/* ── LAYER 3: TABLE CHROME ── */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    opacity: isTable ? 1 : 0,
                    transition: `opacity ${FADE_SLOW}ms cubic-bezier(0.25, 1, 0.5, 1)`,
                  }}
                >
                  <div className="flex items-baseline justify-between" style={{ height: TABLE_TOP }}>
                    <p className="font-code text-[10px] tracking-widest uppercase text-muted-foreground">
                      Structured output
                    </p>
                    <p className="font-code text-[10px] text-muted-foreground">
                      {valueIndices.length} fields extracted
                    </p>
                  </div>

                  {valueIndices.map((fieldIdx, row) => {
                    const field = uc.fields[fieldIdx];
                    const tPos = tablePositions.current.get(fieldIdx);
                    if (!field) return null;

                    let rawText = '';
                    if (crossfading) {
                      for (const line of uc.docLines) {
                        for (const seg of line) {
                          if (seg.fieldIdx === fieldIdx && seg.highlight) {
                            rawText = seg.text;
                            break;
                          }
                        }
                        if (rawText) break;
                      }
                    }

                    return (
                      <div key={fieldIdx}>
                        <span
                          className="absolute font-code text-xs text-muted-foreground whitespace-nowrap"
                          style={{
                            left: 0,
                            top: TABLE_TOP + row * ROW_H + 2,
                          }}
                        >
                          {field.label}
                        </span>
                        {/* Value text inside table chrome — fades out with the layer */}
                        {crossfading && tPos && (
                          <span
                            className="absolute font-code text-[9.5px] font-medium rounded-[2px] px-[3px] py-[1px] whitespace-nowrap"
                            style={{
                              left: tPos.x,
                              top: TABLE_TOP + row * ROW_H,
                              transform: 'scale(1.3)',
                              transformOrigin: 'left center',
                              color: 'hsl(var(--foreground))',
                            }}
                          >
                            {rawText}
                          </span>
                        )}
                        <span
                          className="absolute left-0 right-0 border-b border-border"
                          style={{
                            top: TABLE_TOP + row * ROW_H + 28,
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Screen reader accessible data table */}
              <table className="sr-only">
                <caption>Extracted data from {uc.docTitle}</caption>
                <thead>
                  <tr>
                    <th scope="col">Field</th>
                    <th scope="col">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {uc.fields.map((f, i) => (
                    <tr key={i}>
                      <td>{f.label}</td>
                      <td>{f.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
