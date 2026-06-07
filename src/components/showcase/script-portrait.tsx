export function ScriptPortrait() {
  const C = {
    char: '#FFE7B8',
    prop: '#D6EAFF',
    loc: '#E2F5D6',
  };

  const hl = (color: string): React.CSSProperties => ({
    background: color,
    padding: '0 3px',
    borderRadius: 2,
  });

  const chip = (bg: string, fg: string): React.CSSProperties => ({
    background: bg,
    color: fg,
    fontSize: 10,
    padding: '3px 7px',
    borderRadius: 999,
    display: 'inline-flex',
    alignItems: 'center',
    gap: 4,
    fontWeight: 500,
  });

  const chipDot = (c: string): React.CSSProperties => ({
    width: 5,
    height: 5,
    borderRadius: '50%',
    background: c,
  });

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
        <div style={{ marginLeft: 'auto', fontSize: 11, color: '#6B6B66', letterSpacing: 0.4, textTransform: 'uppercase' as const }}>
          Script Breakdown &middot; Scene 14
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', height: 'calc(100% - 36px)' }}>
        {/* Script pane */}
        <div
          style={{
            padding: '28px 32px',
            overflow: 'hidden',
            background: '#FAFAF7',
            borderRight: '1px solid #E6E6E1',
            fontFamily: '"Courier New", ui-monospace, monospace',
            fontSize: 10.5,
            lineHeight: 1.6,
            color: '#1A1A1A',
          }}
        >
          <div style={{ fontWeight: 700, textTransform: 'uppercase' as const, fontSize: 10.5, marginBottom: 10, letterSpacing: 0.5 }}>
            14. INT. <span style={hl(C.loc)}>WAREHOUSE — LOADING DOCK</span> — NIGHT
          </div>
          <div style={{ marginBottom: 10 }}>
            Rain drums on the corrugated roof. A single sodium lamp swings over a stack of unmarked crates.{' '}
            <span style={hl(C.char)}>MARA</span> (34, sharp-eyed) crouches behind a pallet, a{' '}
            <span style={hl(C.prop)}>silenced pistol</span> resting on her thigh.
          </div>
          <div style={{ textAlign: 'center' as const, fontWeight: 700, textTransform: 'uppercase' as const, marginTop: 12, marginBottom: 2 }}>
            <span style={hl(C.char)}>MARA</span>
          </div>
          <div style={{ textAlign: 'center' as const, fontStyle: 'italic', fontSize: 10, color: '#6B6B66', marginBottom: 2 }}>
            (into earpiece)
          </div>
          <div style={{ maxWidth: 280, margin: '0 auto 10px', textAlign: 'left' as const }}>
            Three trucks. East entrance. They&apos;ve already opened the second one — I can see the{' '}
            <span style={hl(C.prop)}>cargo manifest</span>.
          </div>
          <div style={{ marginBottom: 10 }}>
            <span style={hl(C.char)}>DEACON</span> (V.O.) crackles back through static. Mara sets down the pistol, lifts a{' '}
            <span style={hl(C.prop)}>compact mirror</span> to peek over the pallet.
          </div>
          <div style={{ textAlign: 'center' as const, fontWeight: 700, textTransform: 'uppercase' as const, marginTop: 12, marginBottom: 2 }}>
            <span style={hl(C.char)}>DEACON (V.O.)</span>
          </div>
          <div style={{ maxWidth: 280, margin: '0 auto 10px', textAlign: 'left' as const }}>
            Hold your position. Backup is six minutes out.
          </div>
          <div style={{ marginBottom: 10 }}>
            She pockets the mirror. Movement at the far end of the dock — two figures step into the light, one shouldering a{' '}
            <span style={hl(C.prop)}>black duffel</span>.
          </div>
        </div>

        {/* Breakdown pane */}
        <div style={{ padding: 22, background: '#FFFFFF', display: 'flex', flexDirection: 'column' as const, gap: 16, overflow: 'hidden' }}>
          <div style={{ fontSize: 11, letterSpacing: 1.4, textTransform: 'uppercase' as const, color: '#8A8A85' }}>
            Scene 14 &middot; Breakdown
          </div>

          <div style={{ border: '1px solid #ECECE8', borderRadius: 4, padding: 12, display: 'flex', flexDirection: 'column' as const, gap: 8 }}>
            <div style={{ fontSize: 10, color: '#6B6B66' }}>Location</div>
            <div style={{ display: 'flex', flexWrap: 'wrap' as const, gap: 4 }}>
              <span style={chip('#F1F8EB', '#3A6B2E')}>
                <span style={chipDot('#5BA63A')} />
                Warehouse — Loading Dock
              </span>
            </div>
            <div style={{ fontSize: 10, color: '#6B6B66', marginTop: 4 }}>Time &middot; Pages</div>
            <div style={{ fontSize: 12, fontWeight: 500 }}>Night &middot; 1 &#x215C;</div>
          </div>

          <div style={{ border: '1px solid #ECECE8', borderRadius: 4, padding: 12, display: 'flex', flexDirection: 'column' as const, gap: 8 }}>
            <div style={{ fontSize: 10, color: '#6B6B66' }}>Characters</div>
            <div style={{ display: 'flex', flexWrap: 'wrap' as const, gap: 4 }}>
              {['Mara', 'Deacon (V.O.)', 'Henchman 1', 'Henchman 2'].map((name) => (
                <span key={name} style={chip('#FFF6E2', '#7A5A14')}>
                  <span style={chipDot('#E2A83A')} />
                  {name}
                </span>
              ))}
            </div>
          </div>

          <div style={{ border: '1px solid #ECECE8', borderRadius: 4, padding: 12, display: 'flex', flexDirection: 'column' as const, gap: 8 }}>
            <div style={{ fontSize: 10, color: '#6B6B66' }}>Props</div>
            <div style={{ display: 'flex', flexWrap: 'wrap' as const, gap: 4 }}>
              {['Silenced pistol', 'Cargo manifest', 'Compact mirror', 'Black duffel', 'Earpiece'].map((name) => (
                <span key={name} style={chip('#EBF3FF', '#1F4A87')}>
                  <span style={chipDot('#3A7BD5')} />
                  {name}
                </span>
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, borderTop: '1px solid #ECECE8', paddingTop: 12 }}>
            <div>
              <div style={{ fontSize: 18, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>47</div>
              <div style={{ fontSize: 9, letterSpacing: 1.2, textTransform: 'uppercase' as const, color: '#8A8A85' }}>Scenes</div>
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>23</div>
              <div style={{ fontSize: 9, letterSpacing: 1.2, textTransform: 'uppercase' as const, color: '#8A8A85' }}>Characters</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
