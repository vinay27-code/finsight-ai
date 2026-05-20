import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { TrendingUp, TrendingDown, Bot, Bell, Briefcase, Activity, Zap } from 'lucide-react';
import { useMarketStore } from '../store/marketStore';
import { useWebSocket } from '../hooks/useWebSocket';
import { marketApi, watchlistApi } from '../services/api';
import { PriceChart } from '../components/charts/PriceChart';
import { PriceTicker } from '../components/dashboard/PriceTicker';
import { AIInsightPanel } from '../components/ai/AIInsightPanel';
import { AnomalyFeed } from '../components/ai/AnomalyFeed';
import { WatchlistPanel } from '../components/dashboard/WatchlistPanel';
import { AlertsPanel } from '../components/alerts/AlertsPanel';
import { PortfolioPanel } from '../components/dashboard/PortfolioPanel';
import { PriceData } from '../types';

export default function DashboardPage() {
  useWebSocket();
  const { prices, selectedSymbol, setSelectedSymbol, insight } = useMarketStore();

  const { data: snapshotData } = useQuery({
    queryKey: ['snapshot'],
    queryFn: () => marketApi.getSnapshot().then(r => r.data.data as PriceData[]),
    refetchInterval: 30000,
  });

  const { data: historyData } = useQuery({
    queryKey: ['history', selectedSymbol],
    queryFn: () => marketApi.getHistory(selectedSymbol, 50).then(r => r.data.data),
    refetchInterval: 60000,
  });

  const pricesList = Object.values(prices).length > 0
    ? Object.values(prices)
    : snapshotData || [];

  const selectedPrice = prices[selectedSymbol] || pricesList.find(p => p.symbol === selectedSymbol);

  return (
    <div style={{ minHeight: '100vh', background: '#0a0a1a', color: '#e6edf3' }}>
      {/* Header */}
      <header style={{
        background: 'rgba(13,13,30,0.95)', backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(255,255,255,0.07)',
        padding: '0 32px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        position: 'sticky', top: 0, zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg, #667eea, #764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Zap size={16} color="white" />
          </div>
          <span style={{ fontWeight: 800, fontSize: 18, background: 'linear-gradient(135deg, #818cf8, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            FinSight AI
          </span>
          <span style={{ fontSize: 11, color: '#484f58', fontFamily: 'monospace', marginLeft: 4 }}>LIVE</span>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#34d399', boxShadow: '0 0 8px #34d399', animation: 'pulse 2s infinite' }} />
        </div>
        <div style={{ fontSize: 12, color: '#8b949e' }}>
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </div>
      </header>

      {/* Ticker bar */}
      <PriceTicker prices={pricesList} onSelect={setSelectedSymbol} selectedSymbol={selectedSymbol} />

      {/* Main layout */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 20, padding: '20px 32px', maxWidth: 1600, margin: '0 auto' }}>

        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

          {/* Selected asset header */}
          {selectedPrice && (
            <div style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(16px)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 16, padding: '20px 24px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                    <span style={{ fontSize: 28, fontWeight: 800, color: '#e6edf3' }}>{selectedPrice.symbol}</span>
                    <span style={{ fontSize: 12, padding: '3px 10px', borderRadius: 20, background: 'rgba(129,140,248,0.12)', border: '1px solid rgba(129,140,248,0.25)', color: '#818cf8', fontFamily: 'monospace' }}>
                      {selectedPrice.type.toUpperCase()}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
                    <span style={{ fontSize: 40, fontWeight: 800, color: '#e6edf3' }}>
                      ${selectedPrice.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: selectedPrice.price < 1 ? 6 : 2 })}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: selectedPrice.changePercent >= 0 ? '#34d399' : '#f87171' }}>
                      {selectedPrice.changePercent >= 0 ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                      <span style={{ fontSize: 18, fontWeight: 600 }}>
                        {selectedPrice.changePercent >= 0 ? '+' : ''}{selectedPrice.changePercent.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px', textAlign: 'right' }}>
                  {[
                    ['24h High', `$${selectedPrice.high.toLocaleString()}`],
                    ['24h Low', `$${selectedPrice.low.toLocaleString()}`],
                    ['Open', `$${selectedPrice.open.toLocaleString()}`],
                    ['Volume', selectedPrice.volume > 1e9 ? `${(selectedPrice.volume / 1e9).toFixed(2)}B` : selectedPrice.volume > 1e6 ? `${(selectedPrice.volume / 1e6).toFixed(2)}M` : selectedPrice.volume.toLocaleString()],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <div style={{ fontSize: 11, color: '#484f58', fontFamily: 'monospace', marginBottom: 2 }}>{label}</div>
                      <div style={{ fontSize: 14, fontWeight: 600, color: '#8b949e' }}>{value}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Chart */}
          <PriceChart symbol={selectedSymbol} history={historyData || []} currentPrice={selectedPrice} />

          {/* AI Insight */}
          {insight && <AIInsightPanel insight={insight} />}

          {/* Anomaly feed */}
          <AnomalyFeed />
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <WatchlistPanel prices={prices} onSelect={setSelectedSymbol} selectedSymbol={selectedSymbol} />
          <AlertsPanel />
          <PortfolioPanel prices={prices} />
        </div>
      </div>

      <style>{`
        @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }
      `}</style>
    </div>
  );
}
