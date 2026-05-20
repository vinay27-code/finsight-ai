import { Router } from 'express';
import { getPrice, getHistory, getSnapshot, getInsight, analyzeSymbol } from '../controllers/market.controller';
import { getWatchlist, addToWatchlist, removeFromWatchlist, getAlerts, createAlert, deleteAlert, getPortfolio, addPosition, removePosition, getAIInsights } from '../controllers/dashboard.controller';

const router = Router();

// Market
router.get('/market/price/:type/:symbol', getPrice);
router.get('/market/history/:symbol', getHistory);
router.get('/market/snapshot', getSnapshot);
router.get('/market/insight', getInsight);
router.get('/market/analyze/:symbol', analyzeSymbol);

// Watchlist
router.get('/watchlist', getWatchlist);
router.post('/watchlist', addToWatchlist);
router.delete('/watchlist/:symbol', removeFromWatchlist);

// Alerts
router.get('/alerts', getAlerts);
router.post('/alerts', createAlert);
router.delete('/alerts/:id', deleteAlert);

// Portfolio
router.get('/portfolio', getPortfolio);
router.post('/portfolio', addPosition);
router.delete('/portfolio/:id', removePosition);

// AI
router.get('/insights', getAIInsights);

export default router;
