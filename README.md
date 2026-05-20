# FinSight AI 📈

Real-Time Financial Intelligence Dashboard with AI-powered anomaly detection.

## Features
- 📊 Live stock & crypto prices via WebSockets
- 🤖 GPT-4o anomaly detection & market insights
- ⚡ Redis caching for sub-50ms updates
- 📈 Interactive candlestick & line charts
- 🔔 Price alerts & watchlist
- 💼 Portfolio P&L tracker
- 🚀 Deployed on AWS ECS + CloudFront

## Tech Stack
- **Frontend**: React 18, TypeScript, Tailwind CSS, Recharts
- **Backend**: Node.js, Express, WebSockets
- **APIs**: Finnhub (stocks) + CoinGecko (crypto)
- **Database**: PostgreSQL (Neon) + Redis (Upstash)
- **AI**: OpenAI GPT-4o
- **Cloud**: AWS ECS Fargate, S3, CloudFront

## Quick Start
```bash
# Backend
cd backend
cp .env.example .env
npm install
npm run dev

# Frontend
cd frontend
npm install
npm run dev
```
