import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { IService } from '../../common/interfaces/IService';
import { config } from '../../common/config/config';
import { Logger } from '../../common/utils/logger';
import { User, IUser } from '../../models/User';

export interface UserPayload {
  userId: string;
  email: string;
  role?: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
}

export class AuthenticationService implements IService {
  private initialized: boolean = false;

  async initialize(): Promise<void> {
    try {
      Logger.info('Initializing Authentication Service...');
      
      // Verify JWT secret is set
      if (!config.jwt.secret || config.jwt.secret === 'bnpl-secret-key-change-in-production') {
        Logger.warn('Using default JWT secret. Change this in production!');
      }
      
      this.initialized = true;
      Logger.info('Authentication Service initialized successfully');
    } catch (error) {
      Logger.error('Failed to initialize Authentication Service:', error);
      throw error;
    }
  }

  async shutdown(): Promise<void> {
    Logger.info('Authentication Service shut down');
    this.initialized = false;
  }

  isHealthy(): boolean {
    return this.initialized;
  }

  /**
   * Generate JWT token
   */
  generateToken(payload: UserPayload): string {
    return jwt.sign(payload, config.jwt.secret as string, {
      expiresIn: config.jwt.expiresIn,
    } as jwt.SignOptions);
  }

  /**
   * Verify JWT token
   */
  verifyToken(token: string): UserPayload {
    try {
      return jwt.verify(token, config.jwt.secret) as UserPayload;
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }

  /**
   * Hash password
   */
  async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(10);
    return await bcrypt.hash(password, salt);
  }

  /**
   * Compare password
   */
  async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    return await bcrypt.compare(password, hashedPassword);
  }

  /**
   * Register a new user
   */
  async registerUser(email: string, password: string, name: string): Promise<IUser> {
    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      throw new Error('User with this email already exists');
    }

    // Create new user
    const user = new User({
      email: email.toLowerCase(),
      password,
      name,
    });

    await user.save();
    
    // Don't return password
    const userObj = user.toObject();
    delete (userObj as any).password;
    
    return userObj as IUser;
  }

  /**
   * Login user
   */
  async loginUser(email: string, password: string): Promise<IUser> {
    // Find user and include password
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      throw new Error('Invalid email or password');
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      throw new Error('Invalid email or password');
    }

    // Don't return password
    const userObj = user.toObject();
    delete (userObj as any).password;
    
    return userObj as IUser;
  }

  /**
   * Get user by ID
   */
  async getUserById(userId: string): Promise<IUser | null> {
    const user = await User.findById(userId);
    if (!user) {
      return null;
    }
    
    const userObj = user.toObject();
    delete (userObj as any).password;
    
    return userObj as IUser;
  }
}

export const authenticationService = new AuthenticationService();

