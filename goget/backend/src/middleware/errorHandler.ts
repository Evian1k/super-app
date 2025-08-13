import { NextFunction, Request, Response } from 'express'

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  const status = err.status || 500
  const message = err.message || 'Internal Server Error'
  const details = err.details || undefined

  // eslint-disable-next-line no-console
  if (process.env.NODE_ENV !== 'test') console.error(err)

  res.status(status).json({ error: { message, details } })
}