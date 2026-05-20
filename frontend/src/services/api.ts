import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000/api',
});

export const marketApi = {
  getPrice: (type: string, symbol: string) => api.get(`/market/price/${type}/${symbol}`),
  getHistory: (symbol: string, limit = 100) => api.get(`/market/history/${symbol}?limit=${limit}`),
  getSnapshot: () => api.get('/market/snapshot'),
  getInsight: () => api.get('/market/insight'),
  analyzeSymbol: (symbol: string, type: string) => api.get(`/market/analyze/${symbol}?type=${type}`),
};

export const watchlistApi = {
  get: () => api.get('/watchlist'),
  add: (symbol: string, type: string) => api.post('/watchlist', { symbol, type }),
  remove: (symbol: string) => api.delete(`/watchlist/${symbol}`),
};

export const alertsApi = {
  get: () => api.get('/alerts'),
  create: (data: { symbol: string; type: string; target_price: number; condition: string }) =>
    api.post('/alerts', data),
  delete: (id: string) => api.delete(`/alerts/${id}`),
};

export const portfolioApi = {
  get: () => api.get('/portfolio'),
  add: (data: { symbol: string; type: string; shares: number; avg_buy_price: number }) =>
    api.post('/portfolio', data),
  remove: (id: string) => api.delete(`/portfolio/${id}`),
};

export const insightsApi = {
  get: () => api.get('/insights'),
};
