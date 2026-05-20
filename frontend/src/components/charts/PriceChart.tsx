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
    <div style={{ background: 'rgba(13,13,30,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '10px 14px' }}>
      <p style={{ color: '#8b949e', fontSize: 11, marginBottom: 4, fontFamily: 'monospace' }}>{label}</p>
      <p style={{ color: '#818cf8', fontSize: 15, fontWeight: 700 }}>
        ${Number(payload[0].value).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })}
      </p>
    </div>
  );
};

export function PriceChart({ symbol, history, currentPrice }: Props) {
  const chartData = history.map(h => ({
    time: format(new Date(h.recorded_at), 'HH:mm'),
    price: Number(h.price),
    high: Number(h.high),
    low: Number(h.low),
  }));

  const isPositive = chartData.length > 1
    ? chartData[chartData.length - 1].price >= chartData[0].price
    : (currentPrice?.changePercent ?? 0) >= 0;

  const color = isPositive ? '#34d399' : '#f87171';

  return (
    <div style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: '20px 24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <h3 style={{ fontSize: 14, fontWeight: 600, color: '#e6edf3' }}>{symbol} Price History</h3>
        <span style={{ fontSize: 11, color: '#484f58', fontFamily: 'monospace' }}>
          {chartData.length} data points
        </span>
      </div>

      {chartData.length === 0 ? (
        <div style={{ height: 240, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#484f58', fontSize: 13 }}>
          Collecting price data... Check back in a moment
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={240}>
          <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.3} />
                <stop offset="95%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="time" tick={{ fill: '#484f58', fontSize: 10, fontFamily: 'monospace' }} axisLine={false} tickLine={false} />
            <YAxis
              tick={{ fill: '#484f58', fontSize: 10, fontFamily: 'monospace' }}
              axisLine={false} tickLine={false} width={70}
              tickFormatter={v => `$${v.toLocaleString('en-US', { maximumFractionDigits: 2 })}`}
              domain={['auto', 'auto']}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="price" stroke={color} strokeWidth={2} fill="url(#priceGradient)" dot={false} activeDot={{ r: 4, fill: color }} />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
