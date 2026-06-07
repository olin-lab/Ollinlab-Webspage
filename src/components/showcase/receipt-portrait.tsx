export function ReceiptPortrait() {
  const items: [string, number, number][] = [
    ['Ensalada Capresse', 2, 432.0],
    ['Jamón Serrano', 1, 372.0],
    ['Salmón Ahumado', 1, 410.0],
    ['Aceite de Oliva', 3, 645.0],
    ['Pasta Integral', 4, 152.0],
  ];

  return (
    <div
      style={{
        width: '100%',
        aspectRatio: '4/3',
        background: '#F5F5F2',
        fontFamily: '"Inter", system-ui, sans-serif',
        color: '#0A0A0A',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          height: 36,
          background: '#FFFFFF',
          borderBottom: '1px solid #E6E6E1',
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '0 14px',
        }}
      >
        <div style={{ width: 9, height: 9, borderRadius: '50%', background: '#FF5F57' }} />
        <div style={{ width: 9, height: 9, borderRadius: '50%', background: '#FEBC2E' }} />
        <div style={{ width: 9, height: 9, borderRadius: '50%', background: '#28C840' }} />
        <div
          style={{
            marginLeft: 'auto',
            fontSize: 11,
            color: '#6B6B66',
            letterSpacing: 0.4,
            textTransform: 'uppercase' as const,
          }}
        >
          Receipt Analyzer
        </div>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '38% 1fr',
          height: 'calc(100% - 36px)',
        }}
      >
        {/* Left: receipt */}
        <div
          style={{
            borderRight: '1px solid #E6E6E1',
            padding: 22,
            background: '#FAFAF7',
            display: 'flex',
            flexDirection: 'column' as const,
            gap: 14,
          }}
        >
          <div style={{ fontSize: 10, letterSpacing: 1.4, textTransform: 'uppercase' as const, color: '#8A8A85' }}>
            Source
          </div>
          <div
            style={{
              background: '#FFFFFF',
              border: '1px solid #E6E6E1',
              borderRadius: 2,
              padding: '14px 14px 18px',
              fontFamily: '"JetBrains Mono", ui-monospace, monospace',
              fontSize: 8.5,
              lineHeight: 1.6,
              color: '#1A1A1A',
              boxShadow: '0 1px 0 rgba(0,0,0,0.02), 0 12px 24px -16px rgba(0,0,0,0.18)',
              transform: 'rotate(-0.6deg)',
            }}
          >
            <div style={{ textAlign: 'center' as const, borderBottom: '1px dashed #C9C9C2', paddingBottom: 6, marginBottom: 6 }}>
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 1 }}>LA TRATTORIA DEL CENTRO</div>
              <div style={{ fontSize: 7, color: '#6B6B66' }}>Calle Morelos 214, Col. Centro, CDMX</div>
              <div style={{ fontSize: 7, color: '#6B6B66' }}>RFC: TRC-180923-KL5</div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Folio</span><span>09836-A</span></div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>Fecha</span><span>09/04/2026</span></div>
            <div style={{ borderTop: '1px dashed #C9C9C2', margin: '6px 0' }} />
            {items.map(([n, q, p], i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, whiteSpace: 'nowrap' as const }}>
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', minWidth: 0 }}>
                  {q}&times; {n}
                </span>
                <span style={{ flexShrink: 0, fontVariantNumeric: 'tabular-nums' }}>${p.toFixed(2)}</span>
              </div>
            ))}
            <div style={{ borderTop: '1px dashed #C9C9C2', margin: '6px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 9.5, marginTop: 4 }}>
              <span>TOTAL MXN</span>
              <span>$2,332.76</span>
            </div>
          </div>
        </div>

        {/* Right: extracted data */}
        <div style={{ padding: 22, display: 'flex', flexDirection: 'column' as const, gap: 14, background: '#FFFFFF' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 11, whiteSpace: 'nowrap' as const }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#22C55E', boxShadow: '0 0 0 4px rgba(34,197,94,0.15)' }} />
            <span style={{ fontWeight: 500 }}>Extracted</span>
            <span style={{ color: '#8A8A85', marginLeft: 6 }}>&middot; 12 fields &middot; 5 line items &middot; 1.4s</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 18px', paddingBottom: 14, borderBottom: '1px solid #ECECE8' }}>
            {[
              ['Vendor', 'La Trattoria del Centro'],
              ['Date', '09 Apr 2026'],
              ['Folio', '09836-A'],
              ['Currency', 'MXN'],
            ].map(([label, value]) => (
              <div key={label}>
                <div style={{ fontSize: 9, letterSpacing: 1.2, textTransform: 'uppercase' as const, color: '#8A8A85', marginBottom: 3 }}>{label}</div>
                <div style={{ fontSize: 13, fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>{value}</div>
              </div>
            ))}
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' as const, fontSize: 11, fontVariantNumeric: 'tabular-nums' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left' as const, fontSize: 9, letterSpacing: 1.2, textTransform: 'uppercase' as const, color: '#8A8A85', padding: '0 0 8px', fontWeight: 500, borderBottom: '1px solid #ECECE8' }}>Item</th>
                <th style={{ textAlign: 'right' as const, fontSize: 9, letterSpacing: 1.2, textTransform: 'uppercase' as const, color: '#8A8A85', padding: '0 0 8px', fontWeight: 500, borderBottom: '1px solid #ECECE8', width: 50 }}>Qty</th>
                <th style={{ textAlign: 'right' as const, fontSize: 9, letterSpacing: 1.2, textTransform: 'uppercase' as const, color: '#8A8A85', padding: '0 0 8px', fontWeight: 500, borderBottom: '1px solid #ECECE8', width: 90 }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {items.map(([n, q, p], i) => (
                <tr key={i}>
                  <td style={{ padding: '8px 0', borderBottom: '1px solid #F4F4F1', fontSize: 11.5 }}>{n}</td>
                  <td style={{ padding: '8px 0', borderBottom: '1px solid #F4F4F1', fontSize: 11.5, textAlign: 'right' as const }}>{q}</td>
                  <td style={{ padding: '8px 0', borderBottom: '1px solid #F4F4F1', fontSize: 11.5, textAlign: 'right' as const }}>${p.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 'auto', paddingTop: 12 }}>
            <span style={{ fontSize: 11, color: '#6B6B66' }}>Total</span>
            <span style={{ fontSize: 22, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>
              $2,332.76 <span style={{ fontSize: 12, color: '#8A8A85', fontWeight: 400 }}>MXN</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
