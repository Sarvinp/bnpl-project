import mongoose from 'mongoose';
import { IService } from '../../common/interfaces/IService';
import { config } from '../../common/config/config';
import { Logger } from '../../common/utils/logger';

export class DatabaseService implements IService {
  private connection: typeof mongoose | null = null;
  private isConnected: boolean = false;

  async initialize(): Promise<void> {
    try {
      Logger.info('Initializing Database Service...');
      
      this.connection = await mongoose.connect(config.database.uri, {
        serverSelectionTimeoutMS: 5000,
      });
      this.isConnected = true;
      
      Logger.info('Database Service initialized successfully');
      
      // Setup connection event listeners
      mongoose.connection.on('error', (err) => {
        Logger.error('Database connection error:', err);
        this.isConnected = false;
      });

      mongoose.connection.on('disconnected', () => {
        Logger.warn('Database disconnected');
        this.isConnected = false;
      });

      mongoose.connection.on('connected', () => {
        Logger.info('Database connected');
        this.isConnected = true;
      });
    } catch (error) {
      Logger.warn('Database Service failed to connect. Continuing without database.');
      Logger.warn('MongoDB may not be running. To use database features, ensure MongoDB is running.');
      this.isConnected = false;
      // Don't throw - allow server to start without database
    }
  }

  async shutdown(): Promise<void> {
    try {
      if (this.connection) {
        await mongoose.disconnect();
        this.isConnected = false;
        Logger.info('Database Service shut down successfully');
      }
    } catch (error) {
      Logger.error('Error shutting down Database Service:', error);
      throw error;
    }
  }

  isHealthy(): boolean {
    return this.isConnected && mongoose.connection.readyState === 1;
  }

  getConnection(): typeof mongoose {
    if (!this.connection) {
      throw new Error('Database connection not initialized');
    }
    return this.connection;
  }
}

export const databaseService = new DatabaseService();

