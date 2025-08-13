import jwt, { SignOptions, Secret } from 'jsonwebtoken'
import { env } from '@config/env'

export function signToken(payload: object): string {
  const secret: Secret = env.JWT_SECRET as unknown as Secret
  const options: SignOptions = { expiresIn: env.JWT_EXPIRES_IN as unknown as any }
  return jwt.sign(payload, secret, options)
}

export function verifyToken<T = any>(token: string): T {
  const secret: Secret = env.JWT_SECRET as unknown as Secret
  return jwt.verify(token, secret) as T
}