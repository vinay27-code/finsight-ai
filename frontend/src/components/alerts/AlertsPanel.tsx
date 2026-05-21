import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { alertsApi } from '../../services/api';
import { Alert } from '../../types';
import toast from 'react-hot-toast';

const S = {
  inp: { background: 'transparent', border: '1px solid rgba(255,160,60,0.5)', borderRadius: 8, color: '#fff', fontSize: 12, padding: '8px 12px', outline: 'none', fontFamily: 'inherit', width: '100%' } as React.CSSProperties,
  sel: { background: 'rgba(15,5,0,0.7)', border: '1px solid rgba(255,160,60,0.5)', borderRadius: 8, color: 'rgba(255,210,140,0.95)', fontSize: 12, padding: '8px 12px', outline: 'none', cursor: 'pointer', fontFamily: 'inherit', flex: 1 } as React.CSSProperties,
  btn: { background: 'transparent', border: '1px solid rgba(255,160,60,0.6)', borderRadius: 8, color: 'rgba(255,210,140,0.95)', fontSize: 11, fontWeight: 700, padding: '8px 18px', cursor: 'pointer', fontFamily: 'inherit', letterSpacing: '0.06em', boxShadow: '0 0 12px rgba(255,140,20,0.2)', transition: 'all 0.15s', whiteSpace: 'nowrap' } as React.CSSProperties,
};

export function AlertsPanel() {
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ symbol: '', type: 'stock', target_price: '', condition: 'above' });

  const { data: alerts = [] } = useQuery({ queryKey: ['alerts'], queryFn: () => alertsApi.get().then(r => r.data.data as Alert[]) });
  const createMutation = useMutation({ mutationFn: () => alertsApi.create({ ...form, symbol: form.symbol.toUpperCase(), target_price: Number(form.target_price) }), onSuccess: () => { qc.invalidateQueries({ queryKey: ['alerts'] }); setForm({ symbol: '', type: 'stock', target_price: '', condition: 'above' }); setShowAdd(false); toast.success('Alert created'); }, onError: () => toast.error('Failed') });
  const deleteMutation = useMutation({ mutationFn: (id: string) => alertsApi.delete(id), onSuccess: () => qc.invalidateQueries({ queryKey: ['alerts'] }) });

  const active = (alerts as Alert[]).filter(a => a.is_active);
  const triggered = (alerts as Alert[]).filter(a => !a.is_active).slice(0, 2);

  const hover = (e: React.MouseEvent, on: boolean) => { (e.currentTarget as HTMLButtonElement).style.background = on ? 'rgba(255,140,20,0.15)' : 'transparent'; };

  return (
    <div className="gloss-panel">
      <div style={{ padding: '10px 14px', borderBottom: '1px solid rgba(255,140,40,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', zIndex: 2, position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="section-label">Price Alerts</span>
          {active.length > 0 && <span style={{ background: 'transparent', border: '1px solid rgba(0,255,136,0.4)', color: '#00ff88', fontSize: 10, padding: '1px 7px', borderRadius: 10, fontWeight: 600 }}>{active.length}</span>}
        </div>
        <button style={S.btn} onClick={() => setShowAdd(!showAdd)} onMouseEnter={e => hover(e, true)} onMouseLeave={e => hover(e, false)}>
          {showAdd ? 'Cancel' : '+ Set'}
        </button>
      </div>

      {showAdd && (
        <div style={{ padding: '12px 14px', borderBottom: '1px solid rgba(255,140,30,0.15)', display: 'flex', flexDirection: 'column', gap: 10, zIndex: 2, position: 'relative' }}>
          <input style={S.inp} value={form.symbol} onChange={e => setForm({ ...form, symbol: e.target.value.toUpperCase() })} placeholder="Symbol (e.g. AAPL, BTC)" />
          <div style={{ display: 'flex', gap: 8 }}>
            <select style={S.sel} value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
              <option value="stock">Stock</option>
              <option value="crypto">Crypto</option>
            </select>
            <select style={S.sel} value={form.condition} onChange={e => setForm({ ...form, condition: e.target.value })}>
              <option value="above">Above</option>
              <option value="below">Below</option>
            </select>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input style={{ ...S.inp, flex: 1 }} value={form.target_price} onChange={e => setForm({ ...form, target_price: e.target.value })} placeholder="Target price ($)" type="number" />
            <button style={S.btn} onClick={() => createMutation.mutate()} onMouseEnter={e => hover(e, true)} onMouseLeave={e => hover(e, false)}>Set</button>
          </div>
        </div>
      )}

      {active.length === 0 && !showAdd && (
        <div style={{ padding: '16px 14px', textAlign: 'center', color: 'rgba(255,200,130,0.3)', fontSize: 12, zIndex: 2, position: 'relative' }}>No active alerts</div>
      )}

      {active.map((alert: Alert) => (
        <div key={alert.id} className="data-row" style={{ justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <div style={{ width: 5, height: 5, borderRadius: '50%', background: '#00ff88', boxShadow: '0 0 8px #00ff88' }} className="pulse" />
            <span style={{ fontSize: 12, fontWeight: 700, color: '#fff' }}>{alert.symbol}</span>
            <span style={{ fontSize: 11, color: 'rgba(255,200,130,0.5)' }}>{alert.condition}</span>
            <span style={{ fontSize: 12, color: '#00ff88', fontWeight: 600 }}>${Number(alert.target_price).toLocaleString()}</span>
          </div>
          <button onClick={() => deleteMutation.mutate(alert.id)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(255,160,60,0.35)', fontSize: 18, lineHeight: 1, padding: '0 4px', transition: 'color 0.15s' }}
            onMouseEnter={e => (e.currentTarget.style.color = '#ff3b3b')}
            onMouseLeave={e => (e.currentTarget.style.color = 'rgba(255,160,60,0.35)')}>×</button>
        </div>
      ))}

      {triggered.map((alert: Alert) => (
        <div key={alert.id} className="data-row" style={{ opacity: 0.4 }}>
          <span style={{ fontSize: 11, color: '#00ff88' }}>✓</span>
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>{alert.symbol} triggered</span>
        </div>
      ))}
    </div>
  );
}
