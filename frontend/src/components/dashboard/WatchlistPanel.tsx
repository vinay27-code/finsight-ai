import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { watchlistApi } from '../../services/api';
import { PriceData, WatchlistItem } from '../../types';
import toast from 'react-hot-toast';

interface Props {
  prices: Record<string, PriceData>;
  onSelect: (symbol: string) => void;
  selectedSymbol: string;
}

const S = {
  inp: { background: 'transparent', border: '1px solid rgba(255,160,60,0.5)', borderRadius: 8, color: '#fff', fontSize: 12, padding: '8px 12px', outline: 'none', fontFamily: 'inherit', width: '100%' } as React.CSSProperties,
  sel: { background: 'rgba(15,5,0,0.7)', border: '1px solid rgba(255,160,60,0.5)', borderRadius: 8, color: 'rgba(255,210,140,0.95)', fontSize: 12, padding: '8px 12px', outline: 'none', cursor: 'pointer', fontFamily: 'inherit', flex: 1 } as React.CSSProperties,
  btn: { background: 'transparent', border: '1px solid rgba(255,160,60,0.6)', borderRadius: 8, color: 'rgba(255,210,140,0.95)', fontSize: 11, fontWeight: 700, padding: '8px 18px', cursor: 'pointer', fontFamily: 'inherit', letterSpacing: '0.06em', boxShadow: '0 0 12px rgba(255,140,20,0.2)', transition: 'all 0.15s', whiteSpace: 'nowrap' } as React.CSSProperties,
};

export function WatchlistPanel({ prices, onSelect, selectedSymbol }: Props) {
  const qc = useQueryClient();
  const [symbol, setSymbol] = useState('');
  const [type, setType] = useState('stock');
  const [showAdd, setShowAdd] = useState(false);

  const { data: watchlist = [] } = useQuery({ queryKey: ['watchlist'], queryFn: () => watchlistApi.get().then(r => r.data.data as WatchlistItem[]) });
  const addMutation = useMutation({ mutationFn: () => watchlistApi.add(symbol.toUpperCase(), type), onSuccess: () => { qc.invalidateQueries({ queryKey: ['watchlist'] }); setSymbol(''); setShowAdd(false); toast.success(`${symbol.toUpperCase()} added`); }, onError: () => toast.error('Failed') });
  const removeMutation = useMutation({ mutationFn: (s: string) => watchlistApi.remove(s), onSuccess: () => qc.invalidateQueries({ queryKey: ['watchlist'] }) });

  return (
    <div className="gloss-panel">
      <div style={{ padding: '10px 14px', borderBottom: '1px solid rgba(255,140,40,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 2, position: 'relative' }}>
        <span className="section-label">Watchlist</span>
        <button style={S.btn} onClick={() => setShowAdd(!showAdd)}
          onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,140,20,0.15)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}>
          {showAdd ? 'Cancel' : '+ Add'}
        </button>
      </div>

      {showAdd && (
        <div style={{ padding: '12px 14px', borderBottom: '1px solid rgba(255,140,30,0.15)', display: 'flex', flexDirection: 'column', gap: 10, zIndex: 2, position: 'relative' }}>
          <input style={S.inp} value={symbol} onChange={e => setSymbol(e.target.value.toUpperCase())} placeholder="Symbol (e.g. AAPL, BTC)" />
          <div style={{ display: 'flex', gap: 8 }}>
            <select style={S.sel} value={type} onChange={e => setType(e.target.value)}>
              <option value="stock">Stock</option>
              <option value="crypto">Crypto</option>
            </select>
            <button style={S.btn} onClick={() => addMutation.mutate()}
              onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,140,20,0.15)'; }}
              onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}>
              Add
            </button>
          </div>
        </div>
      )}

      {(watchlist as WatchlistItem[]).length === 0 && !showAdd && (
        <div style={{ padding: '20px 14px', textAlign: 'center', color: 'rgba(255,200,130,0.3)', fontSize: 12, zIndex: 2, position: 'relative' }}>Add symbols to track</div>
      )}

      {(watchlist as WatchlistItem[]).map(item => {
        const price = prices[item.symbol];
        const isSelected = selectedSymbol === item.symbol;
        const isUp = (price?.changePercent ?? 0) >= 0;
        return (
          <div key={item.id} className={`data-row ${isSelected ? 'active' : ''}`} onClick={() => onSelect(item.symbol)}>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{item.symbol}</span>
                <span style={{ fontSize: 9, color: 'rgba(255,180,100,0.5)', border: '1px solid rgba(255,140,40,0.25)', padding: '1px 5px', borderRadius: 4 }}>{item.type}</span>
              </div>
              {price && <div style={{ display: 'flex', gap: 8 }}>
                <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>${price.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: price.price < 1 ? 4 : 2 })}</span>
                <span style={{ fontSize: 11, fontWeight: 600, color: isUp ? '#00ff88' : '#ff3b3b' }}>{isUp ? '+' : ''}{price.changePercent.toFixed(2)}%</span>
              </div>}
            </div>
            <button onClick={e => { e.stopPropagation(); removeMutation.mutate(item.symbol); }}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,160,60,0.35)', fontSize: 18, lineHeight: 1, padding: '0 4px', transition: 'color 0.15s' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#ff3b3b')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,160,60,0.35)')}>×</button>
          </div>
        );
      })}
    </div>
  );
}
