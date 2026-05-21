import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { portfolioApi } from '../../services/api';
import { PriceData, PortfolioItem } from '../../types';
import toast from 'react-hot-toast';

interface Props { prices: Record<string, PriceData>; }

const S = {
  inp: { background: 'transparent', border: '1px solid rgba(255,160,60,0.5)', borderRadius: 8, color: '#fff', fontSize: 12, padding: '8px 12px', outline: 'none', fontFamily: 'inherit', width: '100%' } as React.CSSProperties,
  sel: { background: 'rgba(15,5,0,0.7)', border: '1px solid rgba(255,160,60,0.5)', borderRadius: 8, color: 'rgba(255,210,140,0.95)', fontSize: 12, padding: '8px 12px', outline: 'none', cursor: 'pointer', fontFamily: 'inherit', flex: 1 } as React.CSSProperties,
  btn: { background: 'transparent', border: '1px solid rgba(255,160,60,0.6)', borderRadius: 8, color: 'rgba(255,210,140,0.95)', fontSize: 11, fontWeight: 700, padding: '8px 18px', cursor: 'pointer', fontFamily: 'inherit', letterSpacing: '0.06em', boxShadow: '0 0 12px rgba(255,140,20,0.2)', transition: 'all 0.15s', whiteSpace: 'nowrap' } as React.CSSProperties,
};

export function PortfolioPanel({ prices }: Props) {
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ symbol: '', type: 'stock', shares: '', avg_buy_price: '' });

  const { data: portfolio = [] } = useQuery({ queryKey: ['portfolio'], queryFn: () => portfolioApi.get().then(r => r.data.data as PortfolioItem[]) });
  const addMutation = useMutation({ mutationFn: () => portfolioApi.add({ ...form, symbol: form.symbol.toUpperCase(), shares: Number(form.shares), avg_buy_price: Number(form.avg_buy_price) }), onSuccess: () => { qc.invalidateQueries({ queryKey: ['portfolio'] }); setForm({ symbol: '', type: 'stock', shares: '', avg_buy_price: '' }); setShowAdd(false); toast.success('Position added'); }, onError: () => toast.error('Failed') });
  const removeMutation = useMutation({ mutationFn: (id: string) => portfolioApi.remove(id), onSuccess: () => qc.invalidateQueries({ queryKey: ['portfolio'] }) });

  const totalValue = (portfolio as PortfolioItem[]).reduce((t, item) => { const p = prices[item.symbol]; return t + (p ? p.price * Number(item.shares) : 0); }, 0);
  const totalPnL = (portfolio as PortfolioItem[]).reduce((t, item) => { const p = prices[item.symbol]; return t + (p ? (p.price - Number(item.avg_buy_price)) * Number(item.shares) : 0); }, 0);

  const hover = (e: React.MouseEvent, on: boolean) => { (e.currentTarget as HTMLButtonElement).style.background = on ? 'rgba(255,140,20,0.15)' : 'transparent'; };

  return (
    <div className="gloss-panel">
      <div style={{ padding: '10px 14px', borderBottom: '1px solid rgba(255,140,40,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 2, position: 'relative' }}>
        <span className="section-label">Portfolio</span>
        <button style={S.btn} onClick={() => setShowAdd(!showAdd)} onMouseEnter={e => hover(e, true)} onMouseLeave={e => hover(e, false)}>
          {showAdd ? 'Cancel' : '+ Add'}
        </button>
      </div>

      {/* Summary */}
      {(portfolio as PortfolioItem[]).length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', padding: '10px 14px', borderBottom: '1px solid rgba(255,140,30,0.15)', gap: 8, zIndex: 2, position: 'relative' }}>
          <div>
            <div style={{ fontSize: 9, color: 'rgba(255,180,100,0.5)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 3 }}>Total Value</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#fff' }}>${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          </div>
          <div>
            <div style={{ fontSize: 9, color: 'rgba(255,180,100,0.5)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 3 }}>Total P&L</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: totalPnL >= 0 ? '#00ff88' : '#ff3b3b' }}>
              {totalPnL >= 0 ? '+' : ''}${totalPnL.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      )}

      {/* Add form */}
      {showAdd && (
        <div style={{ padding: '12px 14px', borderBottom: '1px solid rgba(255,140,30,0.15)', display: 'flex', flexDirection: 'column', gap: 10, zIndex: 2, position: 'relative' }}>
          <input style={S.inp} value={form.symbol} onChange={e => setForm({ ...form, symbol: e.target.value.toUpperCase() })} placeholder="Symbol (e.g. AAPL, BTC)" />
          <div style={{ display: 'flex', gap: 8 }}>
            <select style={S.sel} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
              <option value="stock">Stock</option>
              <option value="crypto">Crypto</option>
            </select>
            <input style={{ ...S.inp, flex: 1 }} value={form.shares} onChange={e => setForm({ ...form, shares: e.target.value })} placeholder="Shares / Qty" type="number" />
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input style={{ ...S.inp, flex: 1 }} value={form.avg_buy_price} onChange={e => setForm({ ...form, avg_buy_price: e.target.value })} placeholder="Avg buy price ($)" type="number" />
            <button style={S.btn} onClick={() => addMutation.mutate()} onMouseEnter={e => hover(e, true)} onMouseLeave={e => hover(e, false)}>Add</button>
          </div>
        </div>
      )}

      {(portfolio as PortfolioItem[]).length === 0 && !showAdd && (
        <div style={{ padding: '16px 14px', textAlign: 'center', color: 'rgba(255,200,130,0.3)', fontSize: 12, zIndex: 2, position: 'relative' }}>No positions yet</div>
      )}

      {(portfolio as PortfolioItem[]).map(item => {
        const price = prices[item.symbol];
        const pnl = price ? (price.price - Number(item.avg_buy_price)) * Number(item.shares) : 0;
        const pnlPct = price ? ((price.price - Number(item.avg_buy_price)) / Number(item.avg_buy_price)) * 100 : 0;
        const isUp = pnl >= 0;
        return (
          <div key={item.id} className="data-row" style={{ justifyContent: 'space-between' }}>
            <div>
              <div style={{ display: 'flex', gap: 6, alignItems: 'center', marginBottom: 2 }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: '#fff' }}>{item.symbol}</span>
                <span style={{ fontSize: 9, color: 'rgba(255,180,100,0.4)' }}>{item.shares} @ ${Number(item.avg_buy_price).toLocaleString()}</span>
              </div>
              {price && <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>${price.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>}
            </div>
            <div style={{ textAlign: 'right' }}>
              {price ? <>
                <div style={{ fontSize: 13, fontWeight: 700, color: isUp ? '#00ff88' : '#ff3b3b' }}>{isUp ? '+' : ''}${pnl.toFixed(2)}</div>
                <div style={{ fontSize: 10, color: isUp ? '#00cc6a' : '#cc2222' }}>{isUp ? '+' : ''}{pnlPct.toFixed(2)}%</div>
              </> : <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.2)' }}>—</span>}
            </div>
            <button onClick={() => removeMutation.mutate(item.id)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,160,60,0.35)', fontSize: 18, lineHeight: 1, padding: '0 4px', marginLeft: 8, transition: 'color 0.15s' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#ff3b3b')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,160,60,0.35)')}>×</button>
          </div>
        );
      })}
    </div>
  );
}
