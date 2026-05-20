import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import http from 'http';
import { env } from './config/env';
import { logger } from './utils/logger';
import { setupWebSocket } from './config/websocket';
import routes from './routes/index';

const app = express();
const server = http.createServer(app);

app.use(helmet());
app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));
app.use(express.json());

app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));
app.use('/api', routes);

// Setup WebSocket server
setupWebSocket(server);

server.listen(env.PORT, () => {
  logger.info(`🚀 FinSight API running on port ${env.PORT}`);
  logger.info(`📡 WebSocket server ready on ws://localhost:${env.PORT}/ws`);
});

export default app;
