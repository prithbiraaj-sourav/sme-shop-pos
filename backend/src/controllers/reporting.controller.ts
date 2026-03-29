import { Request, Response, NextFunction } from 'express'
import * as reportingService from '../services/reporting.service'

export async function revenueByOutlet(req: Request, res: Response, next: NextFunction) {
  try {
    const { from, to } = req.query as { from?: string; to?: string }
    const data = await reportingService.getRevenueByOutlet({ from, to })
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
}

export async function topItemsByOutlet(req: Request, res: Response, next: NextFunction) {
  try {
    const limit = Number(req.query.limit ?? 5)
    const data  = await reportingService.getTopItemsByOutlet(Number(req.params.outletId), limit)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
}

export async function topItemsAllOutlets(req: Request, res: Response, next: NextFunction) {
  try {
    const limit = Number(req.query.limit ?? 5)
    const data  = await reportingService.getTopItemsAllOutlets(limit)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
}

export async function summary(req: Request, res: Response, next: NextFunction) {
  try {
    const { from, to } = req.query as { from?: string; to?: string }
    const data = await reportingService.getSalesSummary({ from, to })
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
}
