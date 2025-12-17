import { IService } from '../../common/interfaces/IService';
import { Logger } from '../../common/utils/logger';

export interface ExchangeRate {
  fromCurrency: string;
  toCurrency: string;
  rate: number;
  updatedAt: Date;
}

export interface ExchangeRequest {
  fromCurrency: string;
  toCurrency: string;
  amount: number;
}

export interface ExchangeResult {
  fromAmount: number;
  toAmount: number;
  fromCurrency: string;
  toCurrency: string;
  rate: number;
  fee: number;
  totalAmount: number;
}

export class ExchangeService implements IService {
  private initialized: boolean = false;
  private exchangeRates: Map<string, ExchangeRate> = new Map(); // In-memory storage
  private exchangeFee: number = 0.02; // 2% exchange fee

  async initialize(): Promise<void> {
    try {
      Logger.info('Initializing Exchange Service...');
      
      // Initialize exchange rates (placeholder - in production, fetch from external API)
      this.initializeExchangeRates();
      
      this.initialized = true;
      Logger.info('Exchange Service initialized successfully');
    } catch (error) {
      Logger.error('Failed to initialize Exchange Service:', error);
      throw error;
    }
  }

  async shutdown(): Promise<void> {
    Logger.info('Exchange Service shut down');
    this.initialized = false;
  }

  isHealthy(): boolean {
    return this.initialized;
  }

  /**
   * Initialize default exchange rates
   */
  private initializeExchangeRates(): void {
    // Example rates (USD as base)
    const rates: ExchangeRate[] = [
      { fromCurrency: 'USD', toCurrency: 'EUR', rate: 0.92, updatedAt: new Date() },
      { fromCurrency: 'USD', toCurrency: 'GBP', rate: 0.79, updatedAt: new Date() },
      { fromCurrency: 'EUR', toCurrency: 'USD', rate: 1.09, updatedAt: new Date() },
      { fromCurrency: 'GBP', toCurrency: 'USD', rate: 1.27, updatedAt: new Date() },
    ];

    rates.forEach(rate => {
      const key = `${rate.fromCurrency}_${rate.toCurrency}`;
      this.exchangeRates.set(key, rate);
    });

    Logger.info('Exchange rates initialized');
  }

  /**
   * Get exchange rate between two currencies
   */
  async getExchangeRate(fromCurrency: string, toCurrency: string): Promise<number> {
    if (fromCurrency === toCurrency) {
      return 1;
    }

    const key = `${fromCurrency}_${toCurrency}`;
    const rate = this.exchangeRates.get(key);
    
    if (!rate) {
      throw new Error(`Exchange rate not found for ${fromCurrency} to ${toCurrency}`);
    }

    return rate.rate;
  }

  /**
   * Convert currency
   */
  async exchange(request: ExchangeRequest): Promise<ExchangeResult> {
    const { fromCurrency, toCurrency, amount } = request;

    if (amount <= 0) {
      throw new Error('Amount must be greater than 0');
    }

    const rate = await this.getExchangeRate(fromCurrency, toCurrency);
    const baseAmount = amount * rate;
    const fee = baseAmount * this.exchangeFee;
    const totalAmount = baseAmount - fee;

    Logger.info(`Exchange: ${amount} ${fromCurrency} to ${totalAmount.toFixed(2)} ${toCurrency}`);

    return {
      fromAmount: amount,
      toAmount: totalAmount,
      fromCurrency,
      toCurrency,
      rate,
      fee,
      totalAmount,
    };
  }

  /**
   * Update exchange rate
   */
  async updateExchangeRate(fromCurrency: string, toCurrency: string, rate: number): Promise<void> {
    const key = `${fromCurrency}_${toCurrency}`;
    this.exchangeRates.set(key, {
      fromCurrency,
      toCurrency,
      rate,
      updatedAt: new Date(),
    });

    Logger.info(`Exchange rate updated: ${fromCurrency} to ${toCurrency} = ${rate}`);
  }

  /**
   * Get all available exchange rates
   */
  async getAllRates(): Promise<ExchangeRate[]> {
    return Array.from(this.exchangeRates.values());
  }
}

export const exchangeService = new ExchangeService();

