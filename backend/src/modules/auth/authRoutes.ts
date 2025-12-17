import express, { Request, Response } from 'express';
import { authenticationService } from '../../services/authentication';
import { walletService } from '../../services/wallet';
import { Logger } from '../../common/utils/logger';

const router = express.Router();

interface RegisterRequest extends Request {
  body: {
    email: string;
    password: string;
    name: string;
  };
}

interface LoginRequest extends Request {
  body: {
    email: string;
    password: string;
  };
}

// Register new user
router.post('/register', async (req: RegisterRequest, res: Response) => {
  try {
    const { email, password, name } = req.body;

    // Validation
    if (!email || !password || !name) {
      return res.status(400).json({
        success: false,
        error: 'Email, password, and name are required',
      });
    }

    // Register user
    const user = await authenticationService.registerUser(email, password, name);

    // Create wallet for the user
    try {
      await walletService.createWallet(user._id.toString(), 'USD');
      Logger.info(`Wallet created for user ${user._id}`);
    } catch (walletError) {
      Logger.warn(`Failed to create wallet for user ${user._id}:`, walletError);
      // Continue even if wallet creation fails
    }

    // Generate JWT token
    const token = authenticationService.generateToken({
      userId: user._id.toString(),
      email: user.email,
    });

    res.status(201).json({
      success: true,
      data: {
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
        },
        token,
      },
    });
  } catch (error: any) {
    Logger.error('Registration error:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to register user',
    });
  }
});

// Login user
router.post('/login', async (req: LoginRequest, res: Response) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        error: 'Email and password are required',
      });
    }

    // Login user
    const user = await authenticationService.loginUser(email, password);

    // Generate JWT token
    const token = authenticationService.generateToken({
      userId: user._id.toString(),
      email: user.email,
    });

    res.json({
      success: true,
      data: {
        user: {
          id: user._id,
          email: user.email,
          name: user.name,
        },
        token,
      },
    });
  } catch (error: any) {
    Logger.error('Login error:', error);
    res.status(401).json({
      success: false,
      error: error.message || 'Failed to login',
    });
  }
});

// Get current user (requires authentication middleware - to be added)
router.get('/me', async (req: Request, res: Response) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Authentication required',
      });
    }

    const token = authHeader.substring(7);
    const decoded = authenticationService.verifyToken(token);
    const user = await authenticationService.getUserById(decoded.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    res.json({
      success: true,
      data: {
        id: user._id,
        email: user.email,
        name: user.name,
      },
    });
  } catch (error: any) {
    res.status(401).json({
      success: false,
      error: 'Invalid token',
      message: error.message,
    });
  }
});

export default router;

