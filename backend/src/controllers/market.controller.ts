import { Request, Response, NextFunction } from 'express';
import { getStockPrice, getCryptoPrice, getPriceHistory, getMultiplePrices } from '../services/market.service';
import { analyzeAsset, generateMarketInsight } from '../services/ai.service';
import { query } from '../config/database';

// GET /api/market/price/:type/:symbol
export const getPrice = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { type, symbol } = req.params;
    const price = type === 'stock'
      ? await getStockPrice(symbol)
      : await getCryptoPrice(symbol);

    if (!price) return res.status(404).json({ success: false, error: 'Symbol not found' });
    res.json({ success: true, data: price });
  } catch (err) { next(err); }
};

// GET /api/market/history/:symbol
export const getHistory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { symbol } = req.params;
    const limit = parseInt(req.query.limit as string) || 100;
    const history = await getPriceHistory(symbol, limit);
    res.json({ success: true, data: history });
  } catch (err) { next(err); }
};

// GET /api/market/snapshot
export const getSnapshot = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const symbols = [
      { symbol: 'AAPL', type: 'stock' as const },
      { symbol: 'GOOGL', type: 'stock' as const },
      { symbol: 'MSFT', type: 'stock' as const },
      { symbol: 'TSLA', type: 'stock' as const },
      { symbol: 'NVDA', type: 'stock' as const },
      { symbol: 'BTC', type: 'crypto' as const },
      { symbol: 'ETH', type: 'crypto' as const },
      { symbol: 'SOL', type: 'crypto' as const },
    ];
    const prices = await getMultiplePrices(symbols);
    res.json({ success: true, data: prices });
  } catch (err) { next(err); }
};

// GET /api/market/insight
export const getInsight = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const symbols = [
      { symbol: 'AAPL', type: 'stock' as const },
      { symbol: 'MSFT', type: 'stock' as const },
      { symbol: 'BTC', type: 'crypto' as const },
      { symbol: 'ETH', type: 'crypto' as const },
    ];
    const prices = await getMultiplePrices(symbols);
    const insight = await generateMarketInsight(prices);
    res.json({ success: true, data: insight });
  } catch (err) { next(err); }
};

// GET /api/market/analyze/:symbol
export const analyzeSymbol = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { symbol } = req.params;
    const type = req.query.type as 'stock' | 'crypto' || 'stock';
    const price = type === 'stock' ? await getStockPrice(symbol) : await getCryptoPrice(symbol);
    if (!price) return res.status(404).json({ success: false, error: 'Symbol not found' });
    const history = await getPriceHistory(symbol, 30);
    const analysis = await analyzeAsset(symbol, price, history);
    res.json({ success: true, data: { price, analysis } });
  } catch (err) { next(err); }
};
