import axios from 'axios';
import { env } from '../config/env';
import { cacheGet, cacheSet } from '../config/redis';
import { query } from '../config/database';
import { logger } from '../utils/logger';

export interface PriceData {
  symbol: string;
  type: 'stock' | 'crypto';
  price: number;
  change: number;
  changePercent: number;
  high: number;
  low: number;
  open: number;
  volume: number;
  timestamp: number;
}

// ─── STOCKS via Finnhub ───────────────────────────────────────────────────────
export const getStockPrice = async (symbol: string): Promise<PriceData | null> => {
  const cacheKey = `stock:${symbol}`;
  const cached = await cacheGet(cacheKey);
  if (cached) return JSON.parse(cached);

  try {
    const { data } = await axios.get(`https://finnhub.io/api/v1/quote`, {
      params: { symbol: symbol.toUpperCase(), token: env.FINNHUB_API_KEY },
      timeout: 5000,
    });

    if (!data.c || data.c === 0) return null;

    const priceData: PriceData = {
      symbol: symbol.toUpperCase(),
      type: 'stock',
      price: data.c,
      change: data.d || 0,
      changePercent: data.dp || 0,
      high: data.h || data.c,
      low: data.l || data.c,
      open: data.o || data.c,
      volume: data.v || 0,
      timestamp: Date.now(),
    };

    await cacheSet(cacheKey, JSON.stringify(priceData), 15);
    await savePriceHistory(priceData);
    return priceData;
  } catch (err) {
    logger.error(`Failed to fetch stock ${symbol}`, err);
    return null;
  }
};

// ─── CRYPTO via CoinGecko (free, no API key needed) ──────────────────────────
const CRYPTO_ID_MAP: Record<string, string> = {
  BTC: 'bitcoin', ETH: 'ethereum', SOL: 'solana',
  BNB: 'binancecoin', ADA: 'cardano', XRP: 'ripple',
  DOGE: 'dogecoin', AVAX: 'avalanche-2', MATIC: 'matic-network',
  DOT: 'polkadot', LINK: 'chainlink', UNI: 'uniswap',
};

export const getCryptoPrice = async (symbol: string): Promise<PriceData | null> => {
  const cacheKey = `crypto:${symbol}`;
  const cached = await cacheGet(cacheKey);
  if (cached) return JSON.parse(cached);

  const coinId = CRYPTO_ID_MAP[symbol.toUpperCase()];
  if (!coinId) return null;

  try {
    const { data } = await axios.get(
      `https://api.coingecko.com/api/v3/simple/price`,
      {
        params: {
          ids: coinId,
          vs_currencies: 'usd',
          include_24hr_change: true,
          include_24hr_vol: true,
          include_high_24hr: true,
          include_low_24hr: true,
          include_last_updated_at: true,
        },
        timeout: 5000,
      }
    );

    const coin = data[coinId];
    if (!coin) return null;

    const priceData: PriceData = {
      symbol: symbol.toUpperCase(),
      type: 'crypto',
      price: coin.usd,
      change: 0,
      changePercent: coin.usd_24h_change || 0,
      high: coin.usd_24h_high || coin.usd,
      low: coin.usd_24h_low || coin.usd,
      open: coin.usd,
      volume: coin.usd_24h_vol || 0,
      timestamp: Date.now(),
    };

    await cacheSet(cacheKey, JSON.stringify(priceData), 30);
    await savePriceHistory(priceData);
    return priceData;
  } catch (err) {
    logger.error(`Failed to fetch crypto ${symbol}`, err);
    return null;
  }
};

// ─── Save to DB ───────────────────────────────────────────────────────────────
const savePriceHistory = async (data: PriceData): Promise<void> => {
  try {
    await query(
      `INSERT INTO price_history (symbol, type, price, volume, change_percent, high, low, open)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [data.symbol, data.type, data.price, data.volume, data.changePercent, data.high, data.low, data.open]
    );
  } catch (err) {
    logger.error('Failed to save price history', err);
  }
};

// ─── Get historical prices from DB ───────────────────────────────────────────
export const getPriceHistory = async (symbol: string, limit = 100): Promise<any[]> => {
  const result = await query(
    `SELECT price, volume, change_percent, high, low, open, recorded_at
     FROM price_history WHERE symbol = $1
     ORDER BY recorded_at DESC LIMIT $2`,
    [symbol.toUpperCase(), limit]
  );
  return result.rows.reverse();
};

// ─── Get multiple prices at once ──────────────────────────────────────────────
export const getMultiplePrices = async (
  symbols: Array<{ symbol: string; type: 'stock' | 'crypto' }>
): Promise<PriceData[]> => {
  const results = await Promise.allSettled(
    symbols.map(({ symbol, type }) =>
      type === 'stock' ? getStockPrice(symbol) : getCryptoPrice(symbol)
    )
  );

  return results
    .filter((r): r is PromiseFulfilledResult<PriceData> => r.status === 'fulfilled' && r.value !== null)
    .map(r => r.value);
};
