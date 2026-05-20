import { Bot, Sparkles } from 'lucide-react';

interface Props { insight: string; }

export function AIInsightPanel({ insight }: Props) {
  return (
    <div style={{
      background: 'linear-gradient(135deg, rgba(102,126,234,0.08), rgba(118,75,162,0.08))',
      border: '1px solid rgba(129,140,248,0.25)', borderRadius: 16, padding: '16px 20px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <div style={{ width: 28, height: 28, borderRadius: 8, background: 'linear-gradient(135deg, rgba(102,126,234,0.4), rgba(118,75,162,0.4))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Bot size={14} color="#818cf8" />
        </div>
        <span style={{ fontSize: 13, fontWeight: 600, color: '#818cf8' }}>AI Market Insight</span>
        <Sparkles size={12} color="#818cf8" style={{ marginLeft: 'auto' }} />
      </div>
      <p style={{ fontSize: 13, color: '#8b949e', lineHeight: 1.7, margin: 0 }}>{insight}</p>
    </div>
  );
}
