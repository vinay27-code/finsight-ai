import { useEffect, useRef, useCallback } from 'react';
import { useMarketStore } from '../store/marketStore';
import { WSMessage } from '../types';
import toast from 'react-hot-toast';

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:4000/ws';

export function useWebSocket() {
  const ws = useRef<WebSocket | null>(null);
  const reconnectTimer = useRef<ReturnType<typeof setTimeout>>();
  const { setPrices, setInsight, addAnomaly } = useMarketStore();

  const connect = useCallback(() => {
    if (ws.current?.readyState === WebSocket.OPEN) return;

    ws.current = new WebSocket(WS_URL);

    ws.current.onopen = () => {
      console.log('📡 WebSocket connected');
    };

    ws.current.onmessage = (event) => {
      try {
        const msg: WSMessage = JSON.parse(event.data);
        switch (msg.type) {
          case 'PRICES_UPDATE':
            setPrices(msg.data);
            break;
          case 'MARKET_INSIGHT':
            setInsight(msg.data);
            break;
          case 'ANOMALY':
            addAnomaly({ symbol: msg.symbol!, ...msg.data, timestamp: msg.timestamp });
            if (msg.data.severity === 'critical') {
              toast.error(`⚠️ ${msg.symbol}: ${msg.data.explanation}`, { duration: 8000 });
            } else if (msg.data.severity === 'warning') {
              toast(`📊 ${msg.symbol}: ${msg.data.explanation}`, { duration: 5000 });
            }
            break;
          case 'ALERT_TRIGGERED':
            toast.success(
              `🔔 Alert: ${msg.data.symbol} ${msg.data.condition} $${msg.data.targetPrice}! Current: $${msg.data.currentPrice.toFixed(2)}`,
              { duration: 10000 }
            );
            break;
        }
      } catch { /* ignore */ }
    };

    ws.current.onclose = () => {
      console.log('WebSocket disconnected, reconnecting...');
      reconnectTimer.current = setTimeout(connect, 3000);
    };

    ws.current.onerror = () => {
      ws.current?.close();
    };
  }, [setPrices, setInsight, addAnomaly]);

  useEffect(() => {
    connect();
    return () => {
      clearTimeout(reconnectTimer.current);
      ws.current?.close();
    };
  }, [connect]);

  return ws;
}
