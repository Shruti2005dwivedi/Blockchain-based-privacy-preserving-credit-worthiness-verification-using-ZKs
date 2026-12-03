import { Router } from 'express';
import {
  register,
  login,
  linkWallet,
  getProfile,
} from '../controllers/authController';
import { authenticateToken } from '../middleware/auth';

const router = Router();

/**
 * @route POST /api/auth/register
 * @desc Register a new user (Borrower, Bank, or Lender)
 * @access Public
 */
router.post('/register', register);

/**
 * @route POST /api/auth/login
 * @desc Login user and return JWT token
 * @access Public
 */
router.post('/login', login);

/**
 * @route POST /api/auth/link-wallet
 * @desc Link Ethereum wallet address to user account
 * @access Private
 */
router.post('/link-wallet', authenticateToken as any, linkWallet);

/**
 * @route GET /api/auth/profile
 * @desc Get current user profile
 * @access Private
 */
router.get('/profile', authenticateToken as any, getProfile);

export default router;
