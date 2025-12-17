import { Wallet, WalletResponse, BalanceResponse } from '../types/wallet';
import { getAuthHeader } from './authApi';

const API_BASE_URL = 'http://localhost:5000/api/wallet';

class WalletApiService {
  async getWallet(): Promise<Wallet> {
    const response = await fetch(`${API_BASE_URL}`, {
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
    });

    if (response.status === 401) {
      throw new Error('Unauthorized. Please login again.');
    }

    const result: WalletResponse = await response.json();

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to get wallet');
    }

    return result.data;
  }

  async getBalance(): Promise<number> {
    const response = await fetch(`${API_BASE_URL}/balance`, {
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
    });

    if (response.status === 401) {
      throw new Error('Unauthorized. Please login again.');
    }

    const result: BalanceResponse = await response.json();

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to get balance');
    }

    return result.data.balance;
  }

  async credit(amount: number, description?: string): Promise<Wallet> {
    const response = await fetch(`${API_BASE_URL}/credit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ amount, description }),
    });

    if (response.status === 401) {
      throw new Error('Unauthorized. Please login again.');
    }

    const result: WalletResponse = await response.json();

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to credit wallet');
    }

    return result.data;
  }

  async debit(amount: number, description?: string): Promise<Wallet> {
    const response = await fetch(`${API_BASE_URL}/debit`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeader(),
      },
      body: JSON.stringify({ amount, description }),
    });

    if (response.status === 401) {
      throw new Error('Unauthorized. Please login again.');
    }

    const result: WalletResponse = await response.json();

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to debit wallet');
    }

    return result.data;
  }
}

export const walletApi = new WalletApiService();

