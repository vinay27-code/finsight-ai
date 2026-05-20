import { pool } from './database';
import { logger } from '../utils/logger';

const migrations = `
  CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

  -- Watchlist table
  CREATE TABLE IF NOT EXISTS watchlist (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    symbol VARCHAR(20) NOT NULL,
    type VARCHAR(10) NOT NULL CHECK (type IN ('stock', 'crypto')),
    added_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(symbol, type)
  );

  -- Price history table (time-series)
  CREATE TABLE IF NOT EXISTS price_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    symbol VARCHAR(20) NOT NULL,
    type VARCHAR(10) NOT NULL,
    price DECIMAL(20, 8) NOT NULL,
    volume DECIMAL(20, 2),
    change_percent DECIMAL(10, 4),
    high DECIMAL(20, 8),
    low DECIMAL(20, 8),
    open DECIMAL(20, 8),
    recorded_at TIMESTAMPTZ DEFAULT NOW()
  );

  -- Alerts table
  CREATE TABLE IF NOT EXISTS price_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    symbol VARCHAR(20) NOT NULL,
    type VARCHAR(10) NOT NULL,
    target_price DECIMAL(20, 8) NOT NULL,
    condition VARCHAR(10) NOT NULL CHECK (condition IN ('above', 'below')),
    is_active BOOLEAN DEFAULT true,
    triggered_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
  );

  -- AI insights table
  CREATE TABLE IF NOT EXISTS ai_insights (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    symbol VARCHAR(20) NOT NULL,
    insight_type VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    severity VARCHAR(20) DEFAULT 'info' CHECK (severity IN ('info', 'warning', 'critical')),
    created_at TIMESTAMPTZ DEFAULT NOW()
  );

  -- Portfolio table
  CREATE TABLE IF NOT EXISTS portfolio (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    symbol VARCHAR(20) NOT NULL,
    type VARCHAR(10) NOT NULL,
    shares DECIMAL(20, 8) NOT NULL,
    avg_buy_price DECIMAL(20, 8) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(symbol, type)
  );

  -- Indexes
  CREATE INDEX IF NOT EXISTS idx_price_history_symbol ON price_history(symbol, recorded_at DESC);
  CREATE INDEX IF NOT EXISTS idx_alerts_symbol ON price_alerts(symbol, is_active);
  CREATE INDEX IF NOT EXISTS idx_insights_symbol ON ai_insights(symbol, created_at DESC);
`;

async function migrate() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(migrations);
    await client.query('COMMIT');
    logger.info('✅ Migrations completed');
  } catch (err) {
    await client.query('ROLLBACK');
    logger.error('Migration failed', err);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

migrate();
