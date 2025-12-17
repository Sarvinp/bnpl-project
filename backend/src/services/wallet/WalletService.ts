import { IService } from '../../common/interfaces/IService';
import { Logger } from '../../common/utils/logger';
import { Wallet as WalletModel, IWallet } from '../../models/Wallet';
import { databaseService } from '../database';

export interface WalletData {
  id: string;
  userId: string;
  balance: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  id: string;
  walletId: string;
  amount: number;
  type: 'credit' | 'debit';
  description: string;
  createdAt: Date;
}

export class WalletService implements IService {
  private initialized: boolean = false;

  async initialize(): Promise<void> {
    try {
      Logger.info('Initializing Wallet Service...');
      
      // Initialize wallet service
      // TODO: Connect to database, load wallets, etc.
      
      this.initialized = true;
      Logger.info('Wallet Service initialized successfully');
    } catch (error) {
      Logger.error('Failed to initialize Wallet Service:', error);
      throw error;
    }
  }

  async shutdown(): Promise<void> {
    Logger.info('Wallet Service shut down');
    this.initialized = false;
  }

  isHealthy(): boolean {
    return this.initialized;
  }

  /**
   * Create a new wallet for a user
   */
  async createWallet(userId: string, currency: string = 'USD'): Promise<WalletData> {
    // Check if wallet already exists
    const existingWallet = await WalletModel.findOne({ userId });
    if (existingWallet) {
      throw new Error('Wallet already exists for this user');
    }

    const wallet = new WalletModel({
      userId,
      balance: 0,
      currency: currency.toUpperCase(),
    });

    const savedWallet = await wallet.save();
    Logger.info(`Wallet created for user ${userId}`);
    
    return this.mapToWallet(savedWallet);
  }

  /**
   * Get wallet by ID
   */
  async getWallet(walletId: string): Promise<WalletData | null> {
    const wallet = await WalletModel.findById(walletId);
    return wallet ? this.mapToWallet(wallet) : null;
  }

  /**
   * Get wallet by user ID
   */
  async getWalletByUserId(userId: string): Promise<WalletData | null> {
    const wallet = await WalletModel.findOne({ userId });
    return wallet ? this.mapToWallet(wallet) : null;
  }

  /**
   * Add funds to wallet
   */
  async creditWallet(userId: string, amount: number, description: string): Promise<WalletData> {
    const wallet = await WalletModel.findOne({ userId });
    if (!wallet) {
      throw new Error('Wallet not found');
    }

    wallet.balance += amount;
    await wallet.save();

    Logger.info(`Wallet for user ${userId} credited with ${amount}`);
    return this.mapToWallet(wallet);
  }

  /**
   * Deduct funds from wallet
   */
  async debitWallet(userId: string, amount: number, description: string): Promise<WalletData> {
    const wallet = await WalletModel.findOne({ userId });
    if (!wallet) {
      throw new Error('Wallet not found');
    }

    if (wallet.balance < amount) {
      throw new Error('Insufficient balance');
    }

    wallet.balance -= amount;
    await wallet.save();

    Logger.info(`Wallet for user ${userId} debited with ${amount}`);
    return this.mapToWallet(wallet);
  }

  /**
   * Get wallet balance by user ID
   */
  async getBalance(userId: string): Promise<number> {
    const wallet = await WalletModel.findOne({ userId });
    if (!wallet) {
      throw new Error('Wallet not found');
    }
    return wallet.balance;
  }

  private mapToWallet(wallet: IWallet): WalletData {
    return {
      id: wallet._id.toString(),
      userId: wallet.userId.toString(),
      balance: wallet.balance,
      currency: wallet.currency,
      createdAt: wallet.createdAt.toISOString(),
      updatedAt: wallet.updatedAt.toISOString(),
    };
  }
}

export const walletService = new WalletService();

