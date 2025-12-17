import express, { Request, Response } from 'express';
import cors from 'cors';
import { config } from './common/config/config';
import { serviceManager } from './services';
import { Logger } from './common/utils/logger';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Root route
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'Welcome to BNPL Backend API',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      data: '/api/data',
    },
    timestamp: new Date().toISOString(),
  });
});

// Health check route
app.get('/api/health', async (req: Request, res: Response) => {
  try {
    const servicesHealth = await serviceManager.healthCheck();
    const allHealthy = Object.values(servicesHealth).every(healthy => healthy);
    
    res.status(allHealthy ? 200 : 503).json({
      status: allHealthy ? 'ok' : 'degraded',
      message: 'BNPL Backend is running!',
      timestamp: new Date().toISOString(),
      services: servicesHealth,
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Health check failed',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

// Authentication routes
import authRoutes from './modules/auth/authRoutes';
app.use('/api/auth', authRoutes);

// Wallet routes (requires authentication)
import walletRoutes from './modules/wallet/walletRoutes';
app.use('/api/wallet', walletRoutes);

// API routes
app.get('/api/data', (req: Request, res: Response) => {
  res.json({
    message: 'Hello from BNPL Backend!',
    timestamp: new Date().toISOString(),
    services: {
      database: 'available',
      authentication: 'available',
      wallet: 'available',
      exchange: 'available',
    },
  });
});

// Initialize server
const startServer = async () => {
  try {
    // Initialize all services
    await serviceManager.initializeAll();

    // Start Express server
    const PORT = config.port;
    app.listen(PORT, () => {
      Logger.info(`🚀 BNPL Backend server is running on http://localhost:${PORT}`);
      Logger.info(`📡 API available at http://localhost:${PORT}/api`);
      Logger.info(`🔍 Health check: http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    Logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Graceful shutdown
process.on('SIGTERM', async () => {
  Logger.info('SIGTERM received, shutting down gracefully...');
  await serviceManager.shutdownAll();
  process.exit(0);
});

process.on('SIGINT', async () => {
  Logger.info('SIGINT received, shutting down gracefully...');
  await serviceManager.shutdownAll();
  process.exit(0);
});

// Start the server
startServer();
