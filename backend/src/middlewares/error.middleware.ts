import { Request, Response, NextFunction } from 'express'

interface AppError extends Error {
  status?: number
  code?: string
  detail?: string
}

export function errorHandler(
  err: AppError,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const status = err.status ?? 500
  const dev = process.env.NODE_ENV !== 'production'

  if (err.code === '23505') {
    res.status(409).json({
      success: false,
      message: 'Already exists',
      ...(dev && { detail: err.detail }),
    })
    return
  }

  if (err.code === '23503') {
    res.status(422).json({
      success: false,
      message: 'Referenced record does not exist',
    })
    return
  }

  if (err.code === '23514') {
    res.status(422).json({
      success: false,
      message: 'Data constraint violated',
    })
    return
  }

  if (dev) {
    console.error(`[${status}] ${req.method} ${req.path} — ${err.message}`)
  }

  res.status(status).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(dev && { stack: err.stack }),
  })
}

export function notFound(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    message: `${req.method} ${req.path} not found`,
  })
}
