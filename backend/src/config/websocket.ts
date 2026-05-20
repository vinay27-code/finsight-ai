import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';
import { getMultiplePrices, PriceData } from '../services/market.service';
import { detectAnomalies, generateMarketInsight } from '../services/ai.service';
import { getPriceHistory } from '../services/market.service';
import { query } from '../config/database';
import { logger } from '../utils/logger';

interface WSClient extends WebSocket {
  isAlive: boolean;
  subscriptions: Set<string>;
}

const DEFAULT_SYMBOLS = [
  { symbol: 'AAPL', type: 'stock' as const },
  { symbol: 'GOOGL', type: 'stock' as const },
  { symbol: 'MSFT', type: 'stock' as const },
  { symbol: 'TSLA', type: 'stock' as const },
  { symbol: 'NVDA', type: 'stock' as const },
  { symbol: 'AMZN', type: 'stock' as const },
  { symbol: 'BTC', type: 'crypto' as const },
  { symbol: 'ETH', type: 'crypto' as const },
  { symbol: 'SOL', type: 'crypto' as const },
  { symbol: 'BNB', type: 'crypto' as const },
];

export function setupWebSocket(server: Server): WebSocketServer {
  const wss = new WebSocketServer({ server, path: '/ws' });
  const clients = new Set<WSClient>();

  // Broadcast to all connected clients
  const broadcast = (data: object) => {
    const msg = JSON.stringify(data);
    clients.forEach(client => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(msg);
      }
    });
  };

  // Fetch and broadcast prices every 15 seconds
  const streamPrices = async () => {
    if (clients.size === 0) return;

    try {
      const prices = await getMultiplePrices(DEFAULT_SYMBOLS);

      if (prices.length > 0) {
        broadcast({ type: 'PRICES_UPDATE', data: prices, timestamp: Date.now() });

        // Check for anomalies on significant movers
        const bigMovers = prices.filter(p => Math.abs(p.changePercent) > 3);
        for (const mover of bigMovers.slice(0, 2)) {
          const history = await getPriceHistory(mover.symbol, 30);
          const anomaly = await detectAnomalies(mover.symbol, mover, history);
          if (anomaly?.isAnomaly) {
            broadcast({ type: 'ANOMALY', symbol: mover.symbol, data: anomaly, timestamp: Date.now() });
          }
        }

        // Check price alerts
        await checkAlerts(prices, broadcast);
      }
    } catch (err) {
      logger.error('Price stream error', err);
    }
  };

  // Check and trigger price alerts
  const checkAlerts = async (prices: PriceData[], broadcast: (data: object) => void) => {
    try {
      const alerts = await query(`SELECT * FROM price_alerts WHERE is_active = true`);
      for (const alert of alerts.rows) {
        const price = prices.find(p => p.symbol === alert.symbol);
        if (!price) continue;

        const triggered =
          (alert.condition === 'above' && price.price >= alert.target_price) ||
          (alert.condition === 'below' && price.price <= alert.target_price);

        if (triggered) {
          await query(
            `UPDATE price_alerts SET is_active = false, triggered_at = NOW() WHERE id = $1`,
            [alert.id]
          );
          broadcast({
            type: 'ALERT_TRIGGERED',
            data: { symbol: alert.symbol, condition: alert.condition, targetPrice: alert.target_price, currentPrice: price.price },
            timestamp: Date.now(),
          });
        }
      }
    } catch (err) {
      logger.error('Alert check error', err);
    }
  };

  // Generate market insight every 5 minutes
  const streamInsights = async () => {
    if (clients.size === 0) return;
    try {
      const prices = await getMultiplePrices(DEFAULT_SYMBOLS);
      if (prices.length > 0) {
        const insight = await generateMarketInsight(prices);
        broadcast({ type: 'MARKET_INSIGHT', data: insight, timestamp: Date.now() });
      }
    } catch (err) {
      logger.error('Insight stream error', err);
    }
  };

  wss.on('connection', (ws: WSClient) => {
    ws.isAlive = true;
    ws.subscriptions = new Set();
    clients.add(ws);
    logger.info(`Client connected. Total: ${clients.size}`);

    // Send initial data immediately
    streamPrices();

    ws.on('pong', () => { ws.isAlive = true; });

    ws.on('message', async (message: Buffer) => {
      try {
        const data = JSON.parse(message.toString());
        if (data.type === 'SUBSCRIBE') {
          ws.subscriptions.add(data.symbol);
          ws.send(JSON.stringify({ type: 'SUBSCRIBED', symbol: data.symbol }));
        }
      } catch { /* ignore malformed messages */ }
    });

    ws.on('close', () => {
      clients.delete(ws);
      logger.info(`Client disconnected. Total: ${clients.size}`);
    });

    ws.on('error', () => clients.delete(ws));
  });

  // Heartbeat to detect dead connections
  const heartbeat = setInterval(() => {
    clients.forEach(ws => {
      if (!ws.isAlive) { clients.delete(ws); ws.terminate(); return; }
      ws.isAlive = false;
      ws.ping();
    });
  }, 30000);

  // Price streaming intervals
  const priceInterval = setInterval(streamPrices, 15000);
  const insightInterval = setInterval(streamInsights, 300000);

  wss.on('close', () => {
    clearInterval(heartbeat);
    clearInterval(priceInterval);
    clearInterval(insightInterval);
  });

  logger.info('WebSocket server ready on /ws');
  return wss;
}
