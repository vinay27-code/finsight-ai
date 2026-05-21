import { useQuery } from '@tanstack/react-query';
import { useMarketStore } from '../store/marketStore';
import { useWebSocket } from '../hooks/useWebSocket';
import { marketApi } from '../services/api';
import { PriceChart } from '../components/charts/PriceChart';
import { PriceTicker } from '../components/dashboard/PriceTicker';
import { AIInsightPanel } from '../components/ai/AIInsightPanel';
import { AnomalyFeed } from '../components/ai/AnomalyFeed';
import { WatchlistPanel } from '../components/dashboard/WatchlistPanel';
import { AlertsPanel } from '../components/alerts/AlertsPanel';
import { PortfolioPanel } from '../components/dashboard/PortfolioPanel';
import DarkVeil from '../components/DarkVeil';
import { PriceData } from '../types';

export default function DashboardPage() {
  useWebSocket();
  const { prices, selectedSymbol, setSelectedSymbol, insight, anomalies } = useMarketStore();

  const { data: snapshotData } = useQuery({
    queryKey: ['snapshot'],
    queryFn: () => marketApi.getSnapshot().then(r => r.data.data as PriceData[]),
    refetchInterval: 30000,
  });

  const { data: historyData } = useQuery({
    queryKey: ['history', selectedSymbol],
    queryFn: () => marketApi.getHistory(selectedSymbol, 80).then(r => r.data.data),
    refetchInterval: 30000,
  });

  const pricesList = Object.values(prices).length > 0 ? Object.values(prices) : snapshotData || [];
  const selectedPrice = prices[selectedSymbol] || pricesList.find(p => p.symbol === selectedSymbol);
  const isUp = (selectedPrice?.changePercent ?? 0) >= 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', position: 'relative' }}>

      {/* DarkVeil background */}
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, width: '100vw', height: '100vh' }}>
        <DarkVeil hueShift={30} noiseIntensity={0.02} warpAmount={0.02} scanlineIntensity={0} speed={0.4} scanlineFrequency={0} resolutionScale={1} />
      </div>

      {/* UI layer */}
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>

        {/* Header - fully transparent */}
        <header style={{
          height: 54, background: 'transparent',
          borderBottom: '1px solid rgba(255,150,40,0.3)',
          boxShadow: '0 0 30px rgba(255,120,10,0.08)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 20px', flexShrink: 0, position: 'relative',
        }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 1, background: 'linear-gradient(90deg, transparent, rgba(255,180,80,0.5), transparent)', pointerEvents: 'none' }} />

          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 12,
              background: 'transparent',
              border: '1px solid rgba(255,160,60,0.5)',
              boxShadow: '0 0 12px rgba(255,140,20,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <polyline points="1,14 5,8 9,10 13,4 17,6" stroke="#00ff88" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                <circle cx="17" cy="6" r="2" fill="#00ff88"/>
              </svg>
            </div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: '0.02em', color: '#fff', lineHeight: 1.1 }}>FinSight</div>
              <div style={{ fontSize: 9, color: 'rgba(255,180,100,0.6)', letterSpacing: '0.14em', textTransform: 'uppercase' }}>AI Terminal</div>
            </div>
          </div>

          {/* Status */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#00ff88', boxShadow: '0 0 10px #00ff88' }} className="pulse" />
              <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', letterSpacing: '0.05em' }}>LIVE</span>
            </div>
            <div style={{ width: 1, height: 18, background: 'rgba(255,140,30,0.3)' }} />
            <span style={{ fontSize: 11, color: 'rgba(255,200,150,0.5)' }}>
              {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>

          {/* Tags */}
          <div style={{ display: 'flex', gap: 6 }}>
            {['Equities', 'Crypto', 'AI Insights'].map(tag => (
              <span key={tag} style={{
                fontSize: 10, padding: '4px 10px',
                background: 'transparent',
                border: '1px solid rgba(255,160,60,0.35)',
                borderRadius: 20, color: 'rgba(255,200,130,0.7)',
                letterSpacing: '0.03em',
                boxShadow: '0 0 8px rgba(255,120,10,0.1)',
              }}>{tag}</span>
            ))}
          </div>
        </header>

        {/* Ticker - transparent */}
        <div style={{ background: 'transparent', borderBottom: '1px solid rgba(255,140,30,0.2)', flexShrink: 0 }}>
          <PriceTicker prices={pricesList} onSelect={setSelectedSymbol} selectedSymbol={selectedSymbol} />
        </div>

        {/* Main grid */}
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: '1fr 300px', overflow: 'hidden' }}>

          {/* Left column */}
          <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: 14, gap: 12, borderRight: '1px solid rgba(255,140,30,0.15)' }}>

            {/* Asset hero */}
            {selectedPrice && (
              <div className="glass-card fade-in" style={{ padding: '16px 20px', flexShrink: 0 }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', position: 'relative', zIndex: 2 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                      <span style={{ fontSize: 24, fontWeight: 800, color: '#fff', letterSpacing: '0.02em' }}>{selectedPrice.symbol}</span>
                      <span style={{
                        fontSize: 10, padding: '2px 8px', borderRadius: 6,
                        background: 'transparent',
                        border: '1px solid rgba(255,160,60,0.4)',
                        color: 'rgba(255,200,130,0.8)', letterSpacing: '0.06em',
                      }}>{selectedPrice.type.toUpperCase()}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                      <span style={{ fontSize: 40, fontWeight: 900, color: '#fff', letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>
                        ${selectedPrice.price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: selectedPrice.price < 1 ? 6 : 2 })}
                      </span>
                      <div style={{
                        display: 'flex', alignItems: 'center', gap: 5, padding: '5px 12px',
                        borderRadius: 20, background: 'transparent',
                        border: `1px solid ${isUp ? 'rgba(0,255,136,0.35)' : 'rgba(255,59,59,0.35)'}`,
                        boxShadow: `0 0 12px ${isUp ? 'rgba(0,255,136,0.1)' : 'rgba(255,59,59,0.1)'}`,
                      }}>
                        <span style={{ fontSize: 15, fontWeight: 700, color: isUp ? '#00ff88' : '#ff3b3b' }}>
                          {isUp ? '▲' : '▼'} {Math.abs(selectedPrice.changePercent).toFixed(2)}%
                        </span>
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px 24px', textAlign: 'right' }}>
                    {[
                      ['Open', `$${selectedPrice.open.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`],
                      ['High', `$${selectedPrice.high.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`],
                      ['Low', `$${selectedPrice.low.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`],
                      ['Vol', selectedPrice.volume > 1e9 ? `${(selectedPrice.volume / 1e9).toFixed(1)}B` : selectedPrice.volume > 1e6 ? `${(selectedPrice.volume / 1e6).toFixed(1)}M` : selectedPrice.volume.toLocaleString()],
                    ].map(([label, value]) => (
                      <div key={label}>
                        <div style={{ fontSize: 9, color: 'rgba(255,180,100,0.5)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 3 }}>{label}</div>
                        <div style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.85)', fontVariantNumeric: 'tabular-nums' }}>{value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Chart */}
            <div className="glass-card" style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
              <PriceChart symbol={selectedSymbol} history={historyData || []} currentPrice={selectedPrice} />
            </div>

            {/* AI panels */}
            {(insight || anomalies.length > 0) && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flexShrink: 0 }}>
                {insight && <AIInsightPanel insight={insight} />}
                {anomalies.length > 0 && <AnomalyFeed />}
              </div>
            )}
          </div>

          {/* Right sidebar - transparent */}
          <div style={{ display: 'flex', flexDirection: 'column', overflow: 'auto', padding: 14, gap: 12, background: 'transparent' }}>
            <WatchlistPanel prices={prices} onSelect={setSelectedSymbol} selectedSymbol={selectedSymbol} />
            <AlertsPanel />
            <PortfolioPanel prices={prices} />
          </div>
        </div>
      </div>
    </div>
  );
}
