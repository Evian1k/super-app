import { Request, Response, NextFunction } from 'express'
import { verifyToken } from '@utils/jwt'

export interface AuthPayload {
  userId: string
  role: 'USER' | 'VENDOR' | 'ADMIN'
}

declare global {
  namespace Express {
    interface Request {
      auth?: AuthPayload
    }
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ error: { message: 'Unauthorized' } })
  try {
    const payload = verifyToken<AuthPayload>(token)
    req.auth = payload
    next()
  } catch {
    return res.status(401).json({ error: { message: 'Invalid token' } })
  }
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (token) {
    try {
      const payload = verifyToken<AuthPayload>(token)
      req.auth = payload
    } catch {
      // ignore
    }
  }
  next()
}