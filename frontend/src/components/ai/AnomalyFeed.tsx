import { AlertTriangle, Info, XCircle } from 'lucide-react';
import { useMarketStore } from '../../store/marketStore';
import { formatDistanceToNow } from 'date-fns';

const SEVERITY_STYLES = {
  info: { color: '#818cf8', bg: 'rgba(129,140,248,0.08)', icon: Info, border: 'rgba(129,140,248,0.2)' },
  warning: { color: '#fb923c', bg: 'rgba(251,146,60,0.08)', icon: AlertTriangle, border: 'rgba(251,146,60,0.2)' },
  critical: { color: '#f87171', bg: 'rgba(248,113,113,0.08)', icon: XCircle, border: 'rgba(248,113,113,0.2)' },
};

export function AnomalyFeed() {
  const { anomalies } = useMarketStore();
  if (!anomalies.length) return null;

  return (
    <div style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: '16px 20px' }}>
      <h3 style={{ fontSize: 13, fontWeight: 600, color: '#e6edf3', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
        <AlertTriangle size={14} color="#fb923c" /> AI Anomaly Detection
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {anomalies.slice(0, 5).map((anomaly, i) => {
          const style = SEVERITY_STYLES[anomaly.severity as keyof typeof SEVERITY_STYLES] || SEVERITY_STYLES.info;
          const Icon = style.icon;
          return (
            <div key={i} style={{ display: 'flex', gap: 10, padding: '10px 12px', borderRadius: 10, background: style.bg, border: `1px solid ${style.border}` }}>
              <Icon size={14} color={style.color} style={{ flexShrink: 0, marginTop: 2 }} />
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: style.color, fontFamily: 'monospace' }}>{anomaly.symbol}</span>
                  <span style={{ fontSize: 10, color: '#484f58', fontFamily: 'monospace' }}>
                    {formatDistanceToNow(new Date(anomaly.timestamp), { addSuffix: true })}
                  </span>
                </div>
                <p style={{ fontSize: 12, color: '#8b949e', margin: 0, lineHeight: 1.5 }}>{anomaly.explanation}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
