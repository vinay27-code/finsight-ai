import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { format } from 'date-fns';
import { PriceData, PriceHistory } from '../../types';

interface Props {
  symbol: string;
  history: PriceHistory[];
  currentPrice?: PriceData;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: 'rgba(10,3,0,0.75)',
      border: '1px solid rgba(255,255,255,0.12)',
      borderRadius: 10,
      padding: '8px 12px',
      backdropFilter: 'blur(20px)',
    }}>
      <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', marginBottom: 3 }}>{label}</div>
      <div style={{ fontSize: 16, fontWeight: 700, color: '#fff' }}>
        ${Number(payload[0].value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
      </div>
    </div>
  );
};

export function PriceChart({ symbol, history, currentPrice }: Props) {
  const chartData = history.map(h => ({
    time: format(new Date(h.recorded_at), 'HH:mm'),
    price: Number(h.price),
  }));

  const isPositive = chartData.length > 1
    ? chartData[chartData.length - 1].price >= chartData[0].price
    : (currentPrice?.changePercent ?? 0) >= 0;

  const color = isPositive ? '#00ff88' : '#ff3b3b';
  const gradientId = `grad-${symbol}`;

  return (
    <div style={{ flex: 1, border: '1px solid rgba(255,140,30,0.25)', borderRadius: 12, position: 'relative', overflow: 'hidden', background: 'transparent' }}>
      <div className="glass-header" style={{ justifyContent: 'space-between', background: 'transparent' }}>
        <div>
          <span style={{ fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.7)', letterSpacing: '0.04em' }}>
            {symbol}
          </span>
          <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)', marginLeft: 8 }}>Price History</span>
        </div>
        <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.25)' }}>{chartData.length} pts</span>
      </div>

      <div style={{ padding: '12px 4px 8px' }}>
        {chartData.length === 0 ? (
          <div style={{ height: 220, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', border: '2px solid rgba(0,255,136,0.3)', borderTopColor: 'var(--green)', animation: 'spin 1s linear infinite' }} />
            <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)' }}>Collecting price data...</span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={chartData} margin={{ top: 4, right: 12, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={color} stopOpacity={0.25} />
                  <stop offset="60%" stopColor={color} stopOpacity={0.05} />
                  <stop offset="100%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="1 6" stroke="rgba(255,255,255,0.04)" vertical={false} />
              <XAxis dataKey="time" tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
              <YAxis tick={{ fill: 'rgba(255,255,255,0.2)', fontSize: 10 }} axisLine={false} tickLine={false} width={68}
                tickFormatter={v => `$${v.toLocaleString('en-US', { maximumFractionDigits: 2 })}`}
                domain={['auto', 'auto']} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="price" stroke={color} strokeWidth={1.5}
                fill={`url(#${gradientId})`} dot={false}
                activeDot={{ r: 4, fill: color, stroke: '#000', strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
