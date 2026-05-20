import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Bell } from 'lucide-react';
import { alertsApi } from '../../services/api';
import { Alert } from '../../types';
import toast from 'react-hot-toast';

export function AlertsPanel() {
  const qc = useQueryClient();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ symbol: '', type: 'stock', target_price: '', condition: 'above' });

  const { data: alerts = [] } = useQuery({
    queryKey: ['alerts'],
    queryFn: () => alertsApi.get().then(r => r.data.data as Alert[]),
  });

  const createMutation = useMutation({
    mutationFn: () => alertsApi.create({ ...form, symbol: form.symbol.toUpperCase(), target_price: Number(form.target_price) }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['alerts'] }); setForm({ symbol: '', type: 'stock', target_price: '', condition: 'above' }); setShowAdd(false); toast.success('Alert created!'); },
    onError: () => toast.error('Failed to create alert'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => alertsApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['alerts'] }); },
  });

  const inputStyle = { background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, padding: '8px 12px', color: '#e6edf3', fontSize: 12, fontFamily: 'inherit', outline: 'none', width: '100%' };
  const activeAlerts = alerts.filter(a => a.is_active);
  const triggeredAlerts = alerts.filter(a => !a.is_active).slice(0, 3);

  return (
    <div style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: '16px 20px' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <h3 style={{ fontSize: 13, fontWeight: 600, color: '#e6edf3', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Bell size={14} color="#818cf8" /> Price Alerts
          {activeAlerts.length > 0 && <span style={{ background: '#818cf8', color: 'white', fontSize: 10, padding: '1px 6px', borderRadius: 10, fontFamily: 'monospace' }}>{activeAlerts.length}</span>}
        </h3>
        <button onClick={() => setShowAdd(!showAdd)} style={{ background: 'rgba(129,140,248,0.15)', border: '1px solid rgba(129,140,248,0.3)', borderRadius: 6, padding: '4px 10px', color: '#818cf8', fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}>
          <Plus size={12} /> Add
        </button>
      </div>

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
            <select value={form.condition} onChange={e => setForm({ ...form, condition: e.target.value })} style={{ ...inputStyle, width: 'auto' }}>
              <option value="above">Above</option>
              <option value="below">Below</option>
            </select>
            <input value={form.target_price} onChange={e => setForm({ ...form, target_price: e.target.value })} style={{ ...inputStyle, flex: 1 }} placeholder="Target price ($)" type="number" />
          </div>
          <button onClick={() => createMutation.mutate()} disabled={!form.symbol || !form.target_price}
            style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', border: 'none', borderRadius: 8, padding: '8px', color: 'white', fontSize: 12, cursor: 'pointer', fontWeight: 600 }}>
            Create Alert
          </button>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {activeAlerts.length === 0 && !showAdd && <p style={{ fontSize: 12, color: '#484f58', textAlign: 'center', padding: '8px 0' }}>No active alerts</p>}
        {activeAlerts.map(alert => (
          <div key={alert.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', borderRadius: 10, background: 'rgba(129,140,248,0.06)', border: '1px solid rgba(129,140,248,0.15)' }}>
            <div>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#818cf8', fontFamily: 'monospace' }}>{alert.symbol}</span>
              <span style={{ fontSize: 11, color: '#484f58', marginLeft: 6 }}>{alert.condition} ${Number(alert.target_price).toLocaleString()}</span>
            </div>
            <button onClick={() => deleteMutation.mutate(alert.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#484f58' }}
              onMouseEnter={e => (e.currentTarget.style.color = '#f87171')}
              onMouseLeave={e => (e.currentTarget.style.color = '#484f58')}>
              <Trash2 size={12} />
            </button>
          </div>
        ))}
        {triggeredAlerts.map(alert => (
          <div key={alert.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '8px 10px', borderRadius: 10, background: 'rgba(52,211,153,0.06)', border: '1px solid rgba(52,211,153,0.15)', opacity: 0.7 }}>
            <div>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#34d399', fontFamily: 'monospace' }}>✓ {alert.symbol}</span>
              <span style={{ fontSize: 11, color: '#484f58', marginLeft: 6 }}>triggered</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
