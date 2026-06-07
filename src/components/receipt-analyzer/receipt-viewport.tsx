'use client';

import type { ReactNode } from 'react';

export const VP = {
  bg: 'hsl(240 10% 6%)',
  bgPanel: 'hsl(240 10% 9%)',
  grid: 'hsl(240 10% 14% / 0.35)',
  border: 'hsl(240 10% 18%)',
  text: 'hsl(240 5% 45%)',
  textMid: 'hsl(240 5% 62%)',
  textBright: 'hsl(0 0% 88%)',
  accent: 'hsl(258 50% 62%)',
  accentDim: 'hsl(258 30% 35%)',
  success: 'hsl(160 50% 50%)',
  danger: 'hsl(0 55% 55%)',
} as const;

interface ReceiptViewportProps {
  statusText: string;
  statusActive?: boolean;
  children: ReactNode;
}

const BRACKET_SIZE = 14;
const BRACKET_INSET = 6;

function Bracket({ top, right, bottom, left }: { top?: boolean; right?: boolean; bottom?: boolean; left?: boolean }) {
  return (
    <div
      className="absolute pointer-events-none"
      style={{
        width: BRACKET_SIZE,
        height: BRACKET_SIZE,
        ...(top ? { top: BRACKET_INSET } : {}),
        ...(bottom ? { bottom: BRACKET_INSET } : {}),
        ...(left ? { left: BRACKET_INSET } : {}),
        ...(right ? { right: BRACKET_INSET } : {}),
        borderColor: VP.accentDim,
        ...(top ? { borderTopWidth: 1, borderTopStyle: 'solid' as const } : {}),
        ...(bottom ? { borderBottomWidth: 1, borderBottomStyle: 'solid' as const } : {}),
        ...(left ? { borderLeftWidth: 1, borderLeftStyle: 'solid' as const } : {}),
        ...(right ? { borderRightWidth: 1, borderRightStyle: 'solid' as const } : {}),
      }}
    />
  );
}

export function ReceiptViewport({ statusText, statusActive = false, children }: ReceiptViewportProps) {
  return (
    <div
      className="relative rounded-md overflow-hidden"
      style={{
        background: VP.bg,
        boxShadow: `0 0 0 1px ${VP.border}, 0 4px 40px -10px hsl(258 30% 20% / 0.4)`,
      }}
    >
      {/* Grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(${VP.grid} 1px, transparent 1px),
            linear-gradient(90deg, ${VP.grid} 1px, transparent 1px)
          `,
          backgroundSize: '32px 32px',
        }}
      />

      {/* Corner brackets */}
      <Bracket top left />
      <Bracket top right />
      <Bracket bottom left />
      <Bracket bottom right />

      {/* Content */}
      <div className="relative z-10">{children}</div>

      {/* Status bar */}
      <div
        className="relative z-10 flex items-center gap-2 px-3"
        style={{
          height: 28,
          borderTop: `1px solid ${VP.border}`,
          background: VP.bgPanel,
        }}
      >
        <div
          className="rounded-full flex-shrink-0"
          style={{
            width: 6,
            height: 6,
            background: statusActive ? VP.success : VP.text,
            animation: statusActive ? 'statusPulse 2s ease-in-out infinite' : undefined,
          }}
        />
        <span
          className="font-code"
          style={{
            fontSize: 9,
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            color: VP.text,
          }}
        >
          {statusText}
        </span>
      </div>
    </div>
  );
}
