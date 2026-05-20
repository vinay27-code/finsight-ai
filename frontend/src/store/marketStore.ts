import { create } from 'zustand';
import { PriceData } from '../types';

interface Anomaly {
  symbol: string;
  isAnomaly: boolean;
  severity: string;
  explanation: string;
  timestamp: number;
}

interface MarketState {
  prices: Record<string, PriceData>;
  insight: string;
  anomalies: Anomaly[];
  selectedSymbol: string;
  setPrices: (prices: PriceData[]) => void;
  setInsight: (insight: string) => void;
  addAnomaly: (anomaly: Anomaly) => void;
  setSelectedSymbol: (symbol: string) => void;
}

export const useMarketStore = create<MarketState>((set) => ({
  prices: {},
  insight: '',
  anomalies: [],
  selectedSymbol: 'AAPL',

  setPrices: (prices) =>
    set((state) => ({
      prices: {
        ...state.prices,
        ...Object.fromEntries(prices.map(p => [p.symbol, p])),
      },
    })),

  setInsight: (insight) => set({ insight }),

  addAnomaly: (anomaly) =>
    set((state) => ({
      anomalies: [anomaly, ...state.anomalies].slice(0, 20),
    })),

  setSelectedSymbol: (symbol) => set({ selectedSymbol: symbol }),
}));
