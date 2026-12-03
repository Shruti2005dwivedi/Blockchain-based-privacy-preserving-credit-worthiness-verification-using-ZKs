import jwt, { Secret, SignOptions } from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'default-secret';
const JWT_EXPIRATION = process.env.JWT_EXPIRATION || '7d';

export const generateToken = (payload: { userId: string; email: string; role: string }): string => {
  return jwt.sign(payload, JWT_SECRET as Secret, { expiresIn: JWT_EXPIRATION } as SignOptions);
};

export const verifyToken = (token: string): any => {
  return jwt.verify(token, JWT_SECRET as Secret);
};
