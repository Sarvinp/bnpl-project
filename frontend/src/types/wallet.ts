export interface Wallet {
  id: string;
  userId: string;
  balance: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

export interface WalletResponse {
  success: boolean;
  data: Wallet;
  error?: string;
}

export interface BalanceResponse {
  success: boolean;
  data: {
    balance: number;
  };
  error?: string;
}

