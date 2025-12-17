import express, { Request, Response } from 'express';
import { walletService } from '../../services/wallet';
import { authenticationService } from '../../services/authentication';
import { Logger } from '../../common/utils/logger';

const router = express.Router();

// Middleware to extract user from token
const authenticateUser = (req: Request, res: Response, next: any) => {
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
    (req as any).user = decoded;
    next();
  } catch (error: any) {
    res.status(401).json({
      success: false,
      error: 'Invalid or expired token',
      message: error.message,
    });
  }
};

// All wallet routes require authentication
router.use(authenticateUser);

// Get user's wallet
router.get('/', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const wallet = await walletService.getWalletByUserId(userId);

    if (!wallet) {
      return res.status(404).json({
        success: false,
        error: 'Wallet not found. Please contact support.',
      });
    }

    res.json({
      success: true,
      data: wallet,
    });
  } catch (error: any) {
    Logger.error('Get wallet error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get wallet',
    });
  }
});

// Get wallet balance
router.get('/balance', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const balance = await walletService.getBalance(userId);

    res.json({
      success: true,
      data: { balance },
    });
  } catch (error: any) {
    Logger.error('Get balance error:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to get balance',
    });
  }
});

// Credit wallet (add funds)
router.post('/credit', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const { amount, description } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Valid amount is required',
      });
    }

    const wallet = await walletService.creditWallet(
      userId,
      amount,
      description || 'Deposit'
    );

    res.json({
      success: true,
      data: wallet,
      message: `Successfully credited ${amount} to wallet`,
    });
  } catch (error: any) {
    Logger.error('Credit wallet error:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to credit wallet',
    });
  }
});

// Debit wallet (deduct funds)
router.post('/debit', async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user.userId;
    const { amount, description } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        error: 'Valid amount is required',
      });
    }

    const wallet = await walletService.debitWallet(
      userId,
      amount,
      description || 'Withdrawal'
    );

    res.json({
      success: true,
      data: wallet,
      message: `Successfully debited ${amount} from wallet`,
    });
  } catch (error: any) {
    Logger.error('Debit wallet error:', error);
    res.status(400).json({
      success: false,
      error: error.message || 'Failed to debit wallet',
    });
  }
});

export default router;

