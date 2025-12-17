import React, { useState, useEffect } from 'react';
import './App.css';
import Login from './components/Login';
import Register from './components/Register';
import { User } from './types/auth';
import { Wallet } from './types/wallet';
import { authApi } from './services/authApi';
import { walletApi } from './services/walletApi';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [showLogin, setShowLogin] = useState<boolean>(true);
  const [user, setUser] = useState<User | null>(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [creditAmount, setCreditAmount] = useState<string>('');
  const [debitAmount, setDebitAmount] = useState<string>('');

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('bnpl_token');
    if (token) {
      try {
        const userData = await authApi.getCurrentUser();
        setUser(userData);
        setIsAuthenticated(true);
        await loadWallet();
      } catch (err) {
        authApi.logout();
        setIsAuthenticated(false);
      }
    }
  };

  const loadWallet = async () => {
    try {
      const walletData = await walletApi.getWallet();
      setWallet(walletData);
    } catch (err) {
      console.error('Failed to load wallet:', err);
    }
  };

  const handleLogin = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const { user: userData } = await authApi.login({ email, password });
      setUser(userData);
      setIsAuthenticated(true);
      await loadWallet();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (name: string, email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const { user: userData } = await authApi.register({ name, email, password });
      setUser(userData);
      setIsAuthenticated(true);
      await loadWallet();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    authApi.logout();
    setIsAuthenticated(false);
    setUser(null);
    setWallet(null);
  };

  const handleCredit = async () => {
    const amount = parseFloat(creditAmount);
    if (isNaN(amount) || amount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const updatedWallet = await walletApi.credit(amount, 'Deposit');
      setWallet(updatedWallet);
      setCreditAmount('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to credit wallet');
    } finally {
      setLoading(false);
    }
  };

  const handleDebit = async () => {
    const amount = parseFloat(debitAmount);
    if (isNaN(amount) || amount <= 0) {
      setError('Please enter a valid amount');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const updatedWallet = await walletApi.debit(amount, 'Withdrawal');
      setWallet(updatedWallet);
      setDebitAmount('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to debit wallet');
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return showLogin ? (
      <Login
        onLogin={handleLogin}
        onSwitchToRegister={() => setShowLogin(false)}
        isLoading={loading}
        error={error}
      />
    ) : (
      <Register
        onRegister={handleRegister}
        onSwitchToLogin={() => setShowLogin(true)}
        isLoading={loading}
        error={error}
      />
    );
  }

  return (
    <div className="App">
      <header className="App-header">
        <div className="container">
          <div className="header-top">
            <div>
              <h1>BNPL Platform</h1>
              <p className="user-info">Welcome, {user?.name}!</p>
            </div>
            <button onClick={handleLogout} className="btn-logout">
              Logout
            </button>
          </div>

          {error && (
            <div className="error-banner">
              <span>⚠️ {error}</span>
              <button onClick={() => setError(null)} className="close-error">×</button>
            </div>
          )}

          <div className="wallet-section">
            <div className="card wallet-card">
              <h2>My Wallet</h2>
              {wallet ? (
                <>
                  <div className="wallet-balance">
                    <div className="balance-amount">
                      {wallet.balance.toFixed(2)} {wallet.currency}
                    </div>
                    <div className="balance-label">Available Balance</div>
                  </div>

                  <div className="wallet-actions">
                    <div className="action-group">
                      <h3>Add Funds</h3>
                      <div className="input-group">
                        <input
                          type="number"
                          value={creditAmount}
                          onChange={(e) => setCreditAmount(e.target.value)}
                          placeholder="Amount"
                          step="0.01"
                          min="0.01"
                          disabled={loading}
                        />
                        <button
                          onClick={handleCredit}
                          disabled={loading || !creditAmount}
                          className="btn-action btn-credit"
                        >
                          Add
                        </button>
                      </div>
                    </div>

                    <div className="action-group">
                      <h3>Withdraw Funds</h3>
                      <div className="input-group">
                        <input
                          type="number"
                          value={debitAmount}
                          onChange={(e) => setDebitAmount(e.target.value)}
                          placeholder="Amount"
                          step="0.01"
                          min="0.01"
                          disabled={loading}
                        />
                        <button
                          onClick={handleDebit}
                          disabled={loading || !debitAmount}
                          className="btn-action btn-debit"
                        >
                          Withdraw
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div className="loading-state">
                  <p>Loading wallet...</p>
                </div>
              )}
            </div>

            <div className="card info-card">
              <h3>Wallet Information</h3>
              {wallet && (
                <div className="wallet-info">
                  <div className="info-item">
                    <span className="info-label">Wallet ID:</span>
                    <span className="info-value">{wallet.id}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Currency:</span>
                    <span className="info-value">{wallet.currency}</span>
                  </div>
                  <div className="info-item">
                    <span className="info-label">Created:</span>
                    <span className="info-value">
                      {new Date(wallet.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
    </div>
  );
}

export default App;
