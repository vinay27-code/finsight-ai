import { TrendingUp, TrendingDown } from 'lucide-react';
import { PriceData } from '../../types';

interface Props {
  prices: PriceData[];
  onSelect: (symbol: string) => void;
  selectedSymbol: string;
}

export function PriceTicker({ prices, onSelect, selectedSymbol }: Props) {
  if (!prices.length) return null;

  return (
    <div style={{
      background: 'rgba(13,13,30,0.9)', borderBottom: '1px solid rgba(255,255,255,0.06)',
      padding: '0 32px', overflowX: 'auto', whiteSpace: 'nowrap',
    }}>
      <div style={{ display: 'inline-flex', gap: 4, padding: '8px 0' }}>
        {prices.map(price => (
          <button key={price.symbol} onClick={() => onSelect(price.symbol)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '6px 14px', borderRadius: 8, cursor: 'pointer', border: 'none',
              background: selectedSymbol === price.symbol ? 'rgba(129,140,248,0.15)' : 'transparent',
              outline: selectedSymbol === price.symbol ? '1px solid rgba(129,140,248,0.3)' : 'none',
              transition: 'all 0.2s',
            }}
            onMouseEnter={e => { if (selectedSymbol !== price.symbol) (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.04)'; }}
            onMouseLeave={e => { if (selectedSymbol !== price.symbol) (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#e6edf3', fontFamily: 'monospace' }}>{price.symbol}</span>
            <span style={{ fontSize: 12, color: '#8b949e', fontFamily: 'monospace' }}>
              ${price.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: price.price < 1 ? 4 : 2 })}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 2, fontSize: 11, fontWeight: 600, color: price.changePercent >= 0 ? '#34d399' : '#f87171' }}>
              {price.changePercent >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
              {price.changePercent >= 0 ? '+' : ''}{price.changePercent.toFixed(2)}%
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
