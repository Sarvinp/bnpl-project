// Service registry - exports all services

export { databaseService, DatabaseService } from './database';
export { authenticationService, AuthenticationService } from './authentication';
export { walletService, WalletService } from './wallet';
export { exchangeService, ExchangeService } from './exchange';

// Service manager to initialize all services
import { IService } from '../common/interfaces/IService';
import { databaseService } from './database';
import { authenticationService } from './authentication';
import { walletService } from './wallet';
import { exchangeService } from './exchange';
import { config } from '../common/config/config';
import { Logger } from '../common/utils/logger';

export class ServiceManager {
  private services: Map<string, IService> = new Map();

  constructor() {
    // Register all services
    if (config.services.database.enabled) {
      this.services.set('database', databaseService);
    }
    if (config.services.authentication.enabled) {
      this.services.set('authentication', authenticationService);
    }
    if (config.services.wallet.enabled) {
      this.services.set('wallet', walletService);
    }
    if (config.services.exchange.enabled) {
      this.services.set('exchange', exchangeService);
    }
  }

  async initializeAll(): Promise<void> {
    Logger.info('Initializing all services...');
    
    for (const [name, service] of this.services.entries()) {
      try {
        Logger.info(`Initializing service: ${name}`);
        await service.initialize();
        Logger.info(`Service ${name} initialized successfully`);
      } catch (error) {
        Logger.error(`Failed to initialize service ${name}:`, error);
        // For database service, allow server to start even if MongoDB is not available
        if (name === 'database') {
          Logger.warn(`Continuing without database service. Server will start but database features will be unavailable.`);
        } else {
          throw error;
        }
      }
    }

    Logger.info('Services initialization completed');
  }

  async shutdownAll(): Promise<void> {
    Logger.info('Shutting down all services...');
    
    for (const [name, service] of this.services.entries()) {
      try {
        Logger.info(`Shutting down service: ${name}`);
        await service.shutdown();
      } catch (error) {
        Logger.error(`Error shutting down service ${name}:`, error);
      }
    }

    Logger.info('All services shut down');
  }

  getService(name: string): IService | undefined {
    return this.services.get(name);
  }

  getAllServices(): Map<string, IService> {
    return this.services;
  }

  async healthCheck(): Promise<Record<string, boolean>> {
    const health: Record<string, boolean> = {};
    
    for (const [name, service] of this.services.entries()) {
      health[name] = service.isHealthy();
    }

    return health;
  }
}

export const serviceManager = new ServiceManager();

