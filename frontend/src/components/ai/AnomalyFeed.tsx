import { useMarketStore } from '../../store/marketStore';
import { formatDistanceToNow } from 'date-fns';

const SEV = {
  info: { color: 'rgba(255,255,255,0.5)', bg: 'rgba(255,255,255,0.04)', dot: '#888' },
  warning: { color: '#ffb700', bg: 'rgba(255,183,0,0.06)', dot: '#ffb700' },
  critical: { color: '#ff3b3b', bg: 'rgba(255,59,59,0.06)', dot: '#ff3b3b' },
};

export function AnomalyFeed() {
  const { anomalies } = useMarketStore();
  if (!anomalies.length) return null;

  return (
    <div className="gloss-panel">
      <div className="gloss-header" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#ffb700', boxShadow: '0 0 8px #ffb700' }} className="pulse" />
          <span className="section-label">AI Anomaly Detection</span>
        </div>
        <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)' }}>{anomalies.length} event{anomalies.length !== 1 ? 's' : ''}</span>
      </div>
      <div>
        {anomalies.slice(0, 4).map((a, i) => {
          const s = SEV[a.severity as keyof typeof SEV] || SEV.info;
          return (
            <div key={i} style={{ padding: '8px 14px', borderBottom: '1px solid rgba(255,255,255,0.04)', display: 'flex', gap: 10, alignItems: 'flex-start', background: s.bg }}>
              <div style={{ width: 5, height: 5, borderRadius: '50%', background: s.dot, marginTop: 5, flexShrink: 0, boxShadow: `0 0 6px ${s.dot}` }} />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: s.color }}>{a.symbol}</span>
                  <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.25)' }}>{formatDistanceToNow(new Date(a.timestamp), { addSuffix: true })}</span>
                </div>
                <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', lineHeight: 1.5 }}>{a.explanation}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
