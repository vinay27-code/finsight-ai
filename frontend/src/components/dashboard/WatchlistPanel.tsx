import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Star, TrendingUp, TrendingDown } from 'lucide-react';
import { watchlistApi } from '../../services/api';
import { PriceData, WatchlistItem } from '../../types';
import toast from 'react-hot-toast';

interface Props {
  prices: Record<string, PriceData>;
  onSelect: (symbol: string) => void;
  selectedSymbol: string;
}

export function WatchlistPanel({ prices, onSelect, selectedSymbol }: Props) {
  const qc = useQueryClient();
  const [symbol, setSymbol] = useState('');
  const [type, setType] = useState<'stock' | 'crypto'>('stock');
  const [showAdd, setShowAdd] = useState(false);

  const { data: watchlist = [] } = useQuery({
    queryKey: ['watchlist'],
    queryFn: () => watchlistApi.get().then(r => r.data.data as WatchlistItem[]),
  });

  const addMutation = useMutation({
    mutationFn: () => watchlistApi.add(symbol.toUpperCase(), type),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['watchlist'] }); setSymbol(''); setShowAdd(false); toast.success('Added to watchlist'); },
    onError: () => toast.error('Failed to add'),
  });

  const removeMutation = useMutation({
    mutationFn: (s: string) => watchlistApi.remove(s),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['watchlist'] }); toast.success('Removed'); },
  });

  const inputStyle = { background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '8px 12px', color: '#e6edf3', fontSize: 12, fontFamily: 'inherit', outline: 'none', width: '100%' };

  return (
    <div style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: '16px 20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <h3 style={{ fontSize: 13, fontWeight: 600, color: '#e6edf3', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Star size={14} color="#f59e0b" /> Watchlist
        </h3>
        <button onClick={() => setShowAdd(!showAdd)} style={{ background: 'rgba(129,140,248,0.15)', border: '1px solid rgba(129,140,248,0.3)', borderRadius: 6, padding: '4px 10px', color: '#818cf8', fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
          <Plus size={12} /> Add
        </button>
      </div>

      {showAdd && (
        <div style={{ marginBottom: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <input value={symbol} onChange={e => setSymbol(e.target.value.toUpperCase())} style={inputStyle} placeholder="Symbol (e.g. AAPL, BTC)" />
          <div style={{ display: 'flex', gap: 8 }}>
            <select value={type} onChange={e => setType(e.target.value as any)} style={{ ...inputStyle, flex: 1 }}>
              <option value="stock">Stock</option>
              <option value="crypto">Crypto</option>
            </select>
            <button onClick={() => addMutation.mutate()} disabled={!symbol} style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', border: 'none', borderRadius: 8, padding: '8px 14px', color: 'white', fontSize: 12, cursor: 'pointer', fontWeight: 600 }}>
              Add
            </button>
          </div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {watchlist.length === 0 && <p style={{ fontSize: 12, color: '#484f58', textAlign: 'center', padding: '12px 0' }}>No items yet — add your first symbol</p>}
        {watchlist.map(item => {
          const price = prices[item.symbol];
          const isSelected = selectedSymbol === item.symbol;
          return (
            <div key={item.id} onClick={() => onSelect(item.symbol)}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', borderRadius: 10, cursor: 'pointer', background: isSelected ? 'rgba(129,140,248,0.1)' : 'transparent', border: `1px solid ${isSelected ? 'rgba(129,140,248,0.25)' : 'transparent'}`, transition: 'all 0.15s' }}
              onMouseEnter={e => { if (!isSelected) (e.currentTarget as HTMLDivElement).style.background = 'rgba(255,255,255,0.03)'; }}
              onMouseLeave={e => { if (!isSelected) (e.currentTarget as HTMLDivElement).style.background = 'transparent'; }}>
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#e6edf3', fontFamily: 'monospace' }}>{item.symbol}</div>
                <div style={{ fontSize: 10, color: '#484f58', fontFamily: 'monospace' }}>{item.type}</div>
              </div>
              {price ? (
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: '#e6edf3', fontFamily: 'monospace' }}>
                    ${price.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: price.price < 1 ? 4 : 2 })}
                  </div>
                  <div style={{ fontSize: 11, color: price.changePercent >= 0 ? '#34d399' : '#f87171', display: 'flex', alignItems: 'center', gap: 2, justifyContent: 'flex-end' }}>
                    {price.changePercent >= 0 ? <TrendingUp size={9} /> : <TrendingDown size={9} />}
                    {price.changePercent >= 0 ? '+' : ''}{price.changePercent.toFixed(2)}%
                  </div>
                </div>
              ) : <div style={{ fontSize: 11, color: '#484f58' }}>Loading...</div>}
              <button onClick={e => { e.stopPropagation(); removeMutation.mutate(item.symbol); }}
                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#484f58', padding: '2px 4px', borderRadius: 4, marginLeft: 4 }}
                onMouseEnter={e => (e.currentTarget.style.color = '#f87171')}
                onMouseLeave={e => (e.currentTarget.style.color = '#484f58')}>
                <Trash2 size={12} />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
