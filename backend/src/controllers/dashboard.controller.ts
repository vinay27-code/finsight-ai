import { Request, Response, NextFunction } from 'express';
import { query } from '../config/database';

// ─── WATCHLIST ────────────────────────────────────────────────────────────────
export const getWatchlist = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await query(`SELECT * FROM watchlist ORDER BY added_at DESC`);
    res.json({ success: true, data: result.rows });
  } catch (err) { next(err); }
};

export const addToWatchlist = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { symbol, type } = req.body;
    if (!symbol || !type) return res.status(400).json({ success: false, error: 'symbol and type required' });
    const result = await query(
      `INSERT INTO watchlist (symbol, type) VALUES ($1, $2)
       ON CONFLICT (symbol, type) DO NOTHING RETURNING *`,
      [symbol.toUpperCase(), type]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) { next(err); }
};

export const removeFromWatchlist = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await query(`DELETE FROM watchlist WHERE symbol = $1`, [req.params.symbol.toUpperCase()]);
    res.json({ success: true, message: 'Removed from watchlist' });
  } catch (err) { next(err); }
};

// ─── ALERTS ───────────────────────────────────────────────────────────────────
export const getAlerts = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await query(`SELECT * FROM price_alerts ORDER BY created_at DESC`);
    res.json({ success: true, data: result.rows });
  } catch (err) { next(err); }
};

export const createAlert = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { symbol, type, target_price, condition } = req.body;
    if (!symbol || !type || !target_price || !condition)
      return res.status(400).json({ success: false, error: 'All fields required' });
    const result = await query(
      `INSERT INTO price_alerts (symbol, type, target_price, condition)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [symbol.toUpperCase(), type, target_price, condition]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) { next(err); }
};

export const deleteAlert = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await query(`DELETE FROM price_alerts WHERE id = $1`, [req.params.id]);
    res.json({ success: true, message: 'Alert deleted' });
  } catch (err) { next(err); }
};

// ─── PORTFOLIO ────────────────────────────────────────────────────────────────
export const getPortfolio = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await query(`SELECT * FROM portfolio ORDER BY created_at DESC`);
    res.json({ success: true, data: result.rows });
  } catch (err) { next(err); }
};

export const addPosition = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { symbol, type, shares, avg_buy_price } = req.body;
    const result = await query(
      `INSERT INTO portfolio (symbol, type, shares, avg_buy_price)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (symbol, type) DO UPDATE
       SET shares = portfolio.shares + $3,
           avg_buy_price = (portfolio.avg_buy_price * portfolio.shares + $3 * $4) / (portfolio.shares + $3),
           updated_at = NOW()
       RETURNING *`,
      [symbol.toUpperCase(), type, shares, avg_buy_price]
    );
    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (err) { next(err); }
};

export const removePosition = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await query(`DELETE FROM portfolio WHERE id = $1`, [req.params.id]);
    res.json({ success: true, message: 'Position removed' });
  } catch (err) { next(err); }
};

// ─── AI INSIGHTS HISTORY ─────────────────────────────────────────────────────
export const getAIInsights = async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await query(
      `SELECT * FROM ai_insights ORDER BY created_at DESC LIMIT 20`
    );
    res.json({ success: true, data: result.rows });
  } catch (err) { next(err); }
};
