import jwt from 'jsonwebtoken';
import type { SessionUser } from '@enterprise/types';

export const signAccessToken = (payload: SessionUser, secret: string, expiresIn = '15m') =>
  jwt.sign(payload, secret, { expiresIn });

export const verifyAccessToken = (token: string, secret: string) =>
  jwt.verify(token, secret) as SessionUser;
