import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Briefcase, TrendingUp, TrendingDown } from 'lucide-react';
import { portfolioApi } from '../../services/api';
import { PriceData, PortfolioItem } from '../../types';
import toast from 'react-hot-toast';

interface Props { prices: Record<string, PriceData>; }

export function PortfolioPanel({ prices }: Props) {
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ symbol: '', type: 'stock', shares: '', avg_buy_price: '' });

  const { data: portfolio = [] } = useQuery({
    queryKey: ['portfolio'],
    queryFn: () => portfolioApi.get().then(r => r.data.data as PortfolioItem[]),
  });

  const addMutation = useMutation({
    mutationFn: () => portfolioApi.add({ ...form, symbol: form.symbol.toUpperCase(), shares: Number(form.shares), avg_buy_price: Number(form.avg_buy_price) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['portfolio'] }); setForm({ symbol: '', type: 'stock', shares: '', avg_buy_price: '' }); setShowAdd(false); toast.success('Position added!'); },
    onError: () => toast.error('Failed to add position'),
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => portfolioApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['portfolio'] }),
  });

  const inputStyle = { background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '8px 12px', color: '#e6edf3', fontSize: 12, fontFamily: 'inherit', outline: 'none', width: '100%' };

  const totalPnL = portfolio.reduce((total, item) => {
    const price = prices[item.symbol];
    if (!price) return total;
    const pnl = (price.price - Number(item.avg_buy_price)) * Number(item.shares);
    return total + pnl;
  }, 0);

  const totalValue = portfolio.reduce((total, item) => {
    const price = prices[item.symbol];
    if (!price) return total;
    return total + price.price * Number(item.shares);
  }, 0);

  return (
    <div style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: '16px 20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <h3 style={{ fontSize: 13, fontWeight: 600, color: '#e6edf3', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Briefcase size={14} color="#fb923c" /> Portfolio
        </h3>
        <button onClick={() => setShowAdd(!showAdd)} style={{ background: 'rgba(129,140,248,0.15)', border: '1px solid rgba(129,140,248,0.3)', borderRadius: 6, padding: '4px 10px', color: '#818cf8', fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
          <Plus size={12} /> Add
        </button>
      </div>

      {portfolio.length > 0 && (
        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 12px', borderRadius: 10, background: 'rgba(0,0,0,0.2)', marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 10, color: '#484f58', fontFamily: 'monospace', marginBottom: 2 }}>TOTAL VALUE</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#e6edf3' }}>${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 10, color: '#484f58', fontFamily: 'monospace', marginBottom: 2 }}>TOTAL P&L</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: totalPnL >= 0 ? '#34d399' : '#f87171', display: 'flex', alignItems: 'center', gap: 4, justifyContent: 'flex-end' }}>
              {totalPnL >= 0 ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              {totalPnL >= 0 ? '+' : ''}${totalPnL.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
          </div>
        </div>
      )}

      {showAdd && (
        <div style={{ marginBottom: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <input value={form.symbol} onChange={e => setForm({ ...form, symbol: e.target.value.toUpperCase() })} style={{ ...inputStyle, flex: 1 }} placeholder="Symbol" />
            <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} style={{ ...inputStyle, width: 'auto' }}>
              <option value="stock">Stock</option>
              <option value="crypto">Crypto</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input value={form.shares} onChange={e => setForm({ ...form, shares: e.target.value })} style={{ ...inputStyle, flex: 1 }} placeholder="Shares" type="number" />
            <input value={form.avg_buy_price} onChange={e => setForm({ ...form, avg_buy_price: e.target.value })} style={{ ...inputStyle, flex: 1 }} placeholder="Avg price ($)" type="number" />
          </div>
          <button onClick={() => addMutation.mutate()} disabled={!form.symbol || !form.shares || !form.avg_buy_price}
            style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', border: 'none', borderRadius: 8, padding: '8px', color: 'white', fontSize: 12, cursor: 'pointer', fontWeight: 600 }}>
            Add Position
          </button>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {portfolio.length === 0 && !showAdd && <p style={{ fontSize: 12, color: '#484f58', textAlign: 'center', padding: '8px 0' }}>No positions yet</p>}
        {portfolio.map(item => {
          const price = prices[item.symbol];
          const pnl = price ? (price.price - Number(item.avg_buy_price)) * Number(item.shares) : 0;
          const pnlPct = price ? ((price.price - Number(item.avg_buy_price)) / Number(item.avg_buy_price)) * 100 : 0;

          return (
            <div key={item.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', borderRadius: 10, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#e6edf3', fontFamily: 'monospace' }}>{item.symbol}</div>
                <div style={{ fontSize: 10, color: '#484f58' }}>{item.shares} shares @ ${Number(item.avg_buy_price).toLocaleString()}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                {price ? (
                  <>
                    <div style={{ fontSize: 12, fontWeight: 600, color: pnl >= 0 ? '#34d399' : '#f87171' }}>
                      {pnl >= 0 ? '+' : ''}${pnl.toFixed(2)}
                    </div>
                    <div style={{ fontSize: 10, color: pnlPct >= 0 ? '#34d399' : '#f87171' }}>
                      {pnlPct >= 0 ? '+' : ''}{pnlPct.toFixed(2)}%
                    </div>
                  </>
                ) : <div style={{ fontSize: 10, color: '#484f58' }}>Loading...</div>}
              </div>
              <button onClick={() => removeMutation.mutate(item.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#484f58', marginLeft: 4 }}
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
