interface Props { insight: string; }

export function AIInsightPanel({ insight }: Props) {
  return (
    <div style={{
      background: 'linear-gradient(135deg, rgba(10,132,255,0.08), rgba(0,0,0,0.4))',
      border: '1px solid rgba(10,132,255,0.2)',
      borderRadius: 12,
      padding: '12px 16px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, rgba(10,132,255,0.4), transparent)' }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--blue)', boxShadow: '0 0 8px var(--blue)' }} className="pulse" />
        <span style={{ fontSize: 10, fontWeight: 600, color: 'var(--blue)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>GPT-4o Market Analysis</span>
      </div>
      <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.65)', lineHeight: 1.7 }}>{insight}</p>
    </div>
  );
}
