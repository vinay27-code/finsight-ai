import dotenv from 'dotenv';
dotenv.config();

function req(key: string): string {
  const v = process.env[key];
  if (!v) throw new Error(`Missing env var: ${key}`);
  return v;
}

export const env = {
  PORT: parseInt(process.env.PORT || '4000'),
  NODE_ENV: process.env.NODE_ENV || 'development',
  DATABASE_URL: req('DATABASE_URL'),
  REDIS_URL: req('REDIS_URL'),
  OPENAI_API_KEY: req('OPENAI_API_KEY'),
  FINNHUB_API_KEY: req('FINNHUB_API_KEY'),
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:3000',
};
