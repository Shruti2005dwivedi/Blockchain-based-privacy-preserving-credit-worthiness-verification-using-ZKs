import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { generateToken } from '../utils/jwt';

const prisma = new PrismaClient();

// Validation schemas
const registerSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  role: z.enum(['BORROWER', 'BANK', 'LENDER']),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  // Bank-specific fields
  bankName: z.string().optional(),
  bankCode: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string(),
});

const linkWalletSchema = z.object({
  walletAddress: z.string().regex(/^0x[a-fA-F0-9]{40}$/, 'Invalid Ethereum address'),
});

/**
 * Register a new user
 */
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const validatedData = registerSchema.parse(req.body);

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email },
    });

    if (existingUser) {
      res.status(400).json({ error: 'User with this email already exists' });
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(validatedData.password, 10);

    // Create user with role-specific profile
    const user = await prisma.user.create({
      data: {
        email: validatedData.email,
        password: hashedPassword,
        role: validatedData.role,
        firstName: validatedData.firstName,
        lastName: validatedData.lastName,
        // Create role-specific profiles
        ...(validatedData.role === 'BORROWER' && {
          borrowerProfile: {
            create: {},
          },
        }),
        ...(validatedData.role === 'BANK' && {
          bankProfile: {
            create: {
              bankName: validatedData.bankName || 'Unnamed Bank',
              bankCode: validatedData.bankCode || `BANK${Date.now()}`,
            },
          },
        }),
      },
      select: {
        id: true,
        email: true,
        role: true,
        firstName: true,
        lastName: true,
        createdAt: true,
      },
    });

    // Generate JWT token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    res.status(201).json({
      message: 'User registered successfully',
      user,
      token,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.errors });
      return;
    }
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
};

/**
 * Login user
 */
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const validatedData = loginSchema.parse(req.body);

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: validatedData.email },
      include: {
        borrowerProfile: true,
        bankProfile: true,
      },
    });

    if (!user || !user.isActive) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(validatedData.password, user.password);

    if (!isPasswordValid) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    // Generate JWT token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    res.status(200).json({
      message: 'Login successful',
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName,
        walletAddress: user.walletAddress,
        profile: user.borrowerProfile || user.bankProfile,
      },
      token,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.errors });
      return;
    }
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

/**
 * Link wallet address to user account
 */
export const linkWallet = async (req: any, res: Response): Promise<void> => {
  try {
    const validatedData = linkWalletSchema.parse(req.body);
    const userId = req.user.id;

    // Check if wallet is already linked to another user
    const existingWallet = await prisma.user.findUnique({
      where: { walletAddress: validatedData.walletAddress },
    });

    if (existingWallet && existingWallet.id !== userId) {
      res.status(400).json({ error: 'Wallet address already linked to another account' });
      return;
    }

    // Link wallet to user
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { walletAddress: validatedData.walletAddress },
      select: {
        id: true,
        email: true,
        role: true,
        walletAddress: true,
      },
    });

    res.status(200).json({
      message: 'Wallet linked successfully',
      user: updatedUser,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Validation failed', details: error.errors });
      return;
    }
    console.error('Link wallet error:', error);
    res.status(500).json({ error: 'Failed to link wallet' });
  }
};

/**
 * Get current user profile
 */
export const getProfile = async (req: any, res: Response): Promise<void> => {
  try {
    const userId = req.user.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        role: true,
        firstName: true,
        lastName: true,
        walletAddress: true,
        createdAt: true,
        lastLogin: true,
        borrowerProfile: true,
        bankProfile: true,
      },
    });

    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.status(200).json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};
