import { AuthResponse, LoginCredentials, RegisterData, User } from '../types/auth';

const API_BASE_URL = 'http://localhost:5000/api/auth';

const getToken = (): string | null => {
  return localStorage.getItem('bnpl_token');
};

const setToken = (token: string): void => {
  localStorage.setItem('bnpl_token', token);
};

export const removeToken = (): void => {
  localStorage.removeItem('bnpl_token');
};

export const getAuthHeader = (): { Authorization: string } | {} => {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

class AuthApiService {
  async register(data: RegisterData): Promise<{ user: User; token: string }> {
    const response = await fetch(`${API_BASE_URL}/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    const result: AuthResponse = await response.json();

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to register');
    }

    setToken(result.data.token);
    return result.data;
  }

  async login(credentials: LoginCredentials): Promise<{ user: User; token: string }> {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials),
    });

    const result: AuthResponse = await response.json();

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to login');
    }

    setToken(result.data.token);
    return result.data;
  }

  async getCurrentUser(): Promise<User> {
    const token = getToken();
    if (!token) {
      throw new Error('No token found');
    }

    const response = await fetch(`${API_BASE_URL}/me`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await response.json();

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to get user');
    }

    return result.data;
  }

  logout(): void {
    removeToken();
  }
}

export const authApi = new AuthApiService();

