/// <reference types="vite/client" />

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

export interface PriceHistory {
  price: string;
  volume: string;
  change_percent: string;
  high: string;
  low: string;
  open: string;
  recorded_at: string;
}

export interface WatchlistItem {
  id: string;
  symbol: string;
  type: 'stock' | 'crypto';
  added_at: string;
}

export interface Alert {
  id: string;
  symbol: string;
  type: 'stock' | 'crypto';
  target_price: string;
  condition: 'above' | 'below';
  is_active: boolean;
  triggered_at?: string;
  created_at: string;
}

export interface PortfolioItem {
  id: string;
  symbol: string;
  type: 'stock' | 'crypto';
  shares: string;
  avg_buy_price: string;
  created_at: string;
}

export interface AIInsight {
  id: string;
  symbol: string;
  insight_type: string;
  content: string;
  severity: 'info' | 'warning' | 'critical';
  created_at: string;
}

export interface WSMessage {
  type: 'PRICES_UPDATE' | 'ANOMALY' | 'ALERT_TRIGGERED' | 'MARKET_INSIGHT' | 'SUBSCRIBED';
  data: any;
  symbol?: string;
  timestamp: number;
}
