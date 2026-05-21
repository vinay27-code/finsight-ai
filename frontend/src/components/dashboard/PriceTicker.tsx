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
      background: 'linear-gradient(180deg, #111111 0%, #0a0a0a 100%)',
      borderBottom: '1px solid rgba(255,255,255,0.06)',
      overflowX: 'auto',
      whiteSpace: 'nowrap',
      height: 38,
      display: 'flex',
      alignItems: 'center',
      position: 'relative',
    }}>
      {/* Subtle top sheen */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)', pointerEvents: 'none' }} />

      {prices.map(price => {
        const isUp = price.changePercent >= 0;
        const isActive = selectedSymbol === price.symbol;
        return (
          <div key={price.symbol} className={`ticker-item ${isActive ? 'active' : ''}`} onClick={() => onSelect(price.symbol)}>
            <span style={{ fontSize: 11, fontWeight: 700, color: isActive ? '#fff' : 'rgba(255,255,255,0.7)', letterSpacing: '0.04em' }}>
              {price.symbol}
            </span>
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.9)', fontVariantNumeric: 'tabular-nums' }}>
              ${price.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: price.price < 1 ? 4 : 2 })}
            </span>
            <span style={{ fontSize: 10, fontWeight: 600, color: isUp ? 'var(--green)' : 'var(--red)' }}>
              {isUp ? '+' : ''}{price.changePercent.toFixed(2)}%
            </span>
          </div>
        );
      })}
    </div>
  );
}
