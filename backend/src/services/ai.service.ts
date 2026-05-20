import OpenAI from 'openai';
import { env } from '../config/env';
import { query } from '../config/database';
import { cacheGet, cacheSet } from '../config/redis';
import { PriceData } from './market.service';
import { logger } from '../utils/logger';

const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });

// ─── Anomaly Detection ────────────────────────────────────────────────────────
export const detectAnomalies = async (
  symbol: string,
  currentPrice: PriceData,
  priceHistory: any[]
): Promise<{ isAnomaly: boolean; severity: string; explanation: string } | null> => {
  if (priceHistory.length < 10) return null;

  const cacheKey = `anomaly:${symbol}:${Math.floor(Date.now() / 60000)}`;
  const cached = await cacheGet(cacheKey);
  if (cached) return JSON.parse(cached);

  try {
    const prices = priceHistory.slice(-20).map(h => h.price);
    const avg = prices.reduce((a: number, b: number) => a + Number(b), 0) / prices.length;
    const stdDev = Math.sqrt(prices.reduce((sq: number, n: number) => sq + Math.pow(Number(n) - avg, 2), 0) / prices.length);
    const zScore = Math.abs((currentPrice.price - avg) / stdDev);

    // Only call GPT if z-score suggests anomaly
    if (zScore < 2) {
      return { isAnomaly: false, severity: 'info', explanation: 'Price within normal range' };
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: `You are a financial analyst AI specializing in price anomaly detection. 
Analyze market data and provide concise, actionable insights. Be direct and specific.`,
        },
        {
          role: 'user',
          content: `Analyze this price anomaly for ${symbol}:
- Current price: $${currentPrice.price}
- 24h change: ${currentPrice.changePercent.toFixed(2)}%
- Z-score from 20-period mean: ${zScore.toFixed(2)}
- 20-period average: $${avg.toFixed(2)}
- Standard deviation: $${stdDev.toFixed(2)}
- 24h High: $${currentPrice.high}, Low: $${currentPrice.low}
- Volume: ${currentPrice.volume.toLocaleString()}

Is this a significant anomaly? Assess severity (info/warning/critical) and explain in 2 sentences max.
Respond in JSON: {"isAnomaly": bool, "severity": "info|warning|critical", "explanation": "..."}`,
        },
      ],
      max_tokens: 200,
      temperature: 0.3,
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(completion.choices[0].message.content || '{}');
    await cacheSet(cacheKey, JSON.stringify(result), 60);

    // Save to DB
    if (result.isAnomaly) {
      await query(
        `INSERT INTO ai_insights (symbol, insight_type, content, severity)
         VALUES ($1, 'anomaly', $2, $3)`,
        [symbol, result.explanation, result.severity]
      );
    }

    return result;
  } catch (err) {
    logger.error('Anomaly detection failed', err);
    return null;
  }
};

// ─── Market Insight Summary ───────────────────────────────────────────────────
export const generateMarketInsight = async (
  prices: PriceData[]
): Promise<string> => {
  const cacheKey = `insight:market:${Math.floor(Date.now() / 300000)}`; // 5 min cache
  const cached = await cacheGet(cacheKey);
  if (cached) return cached;

  try {
    const summary = prices.map(p =>
      `${p.symbol}: $${p.price.toFixed(2)} (${p.changePercent >= 0 ? '+' : ''}${p.changePercent.toFixed(2)}%)`
    ).join(', ');

    const gainers = prices.filter(p => p.changePercent > 2).map(p => p.symbol);
    const losers = prices.filter(p => p.changePercent < -2).map(p => p.symbol);

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'You are a concise financial market analyst. Provide brief, insightful market summaries in 3 sentences max.',
        },
        {
          role: 'user',
          content: `Current market snapshot: ${summary}
Gainers: ${gainers.join(', ') || 'none'}. Losers: ${losers.join(', ') || 'none'}.
Give a brief market sentiment summary.`,
        },
      ],
      max_tokens: 150,
      temperature: 0.5,
    });

    const insight = completion.choices[0].message.content || 'Market data unavailable.';
    await cacheSet(cacheKey, insight, 300);
    return insight;
  } catch (err) {
    logger.error('Market insight failed', err);
    return 'Unable to generate market insight at this time.';
  }
};

// ─── Single Asset Analysis ────────────────────────────────────────────────────
export const analyzeAsset = async (
  symbol: string,
  currentPrice: PriceData,
  history: any[]
): Promise<string> => {
  const cacheKey = `analysis:${symbol}:${Math.floor(Date.now() / 300000)}`;
  const cached = await cacheGet(cacheKey);
  if (cached) return cached;

  try {
    const prices = history.slice(-30).map((h: any) => Number(h.price));
    const avg7 = prices.slice(-7).reduce((a: number, b: number) => a + b, 0) / Math.min(7, prices.length);
    const avg30 = prices.reduce((a: number, b: number) => a + b, 0) / prices.length;
    const trend = avg7 > avg30 ? 'bullish' : 'bearish';

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [
        {
          role: 'system',
          content: 'You are a technical analyst. Provide concise, data-driven asset analysis in 3 sentences.',
        },
        {
          role: 'user',
          content: `Analyze ${symbol}:
Price: $${currentPrice.price}
24h Change: ${currentPrice.changePercent.toFixed(2)}%
7-day avg: $${avg7.toFixed(2)}, 30-day avg: $${avg30.toFixed(2)}
Trend: ${trend}
High: $${currentPrice.high}, Low: $${currentPrice.low}
Provide technical analysis and short-term outlook.`,
        },
      ],
      max_tokens: 200,
      temperature: 0.4,
    });

    const analysis = completion.choices[0].message.content || 'Analysis unavailable.';
    await cacheSet(cacheKey, analysis, 300);
    return analysis;
  } catch (err) {
    logger.error('Asset analysis failed', err);
    return 'Unable to generate analysis at this time.';
  }
};
