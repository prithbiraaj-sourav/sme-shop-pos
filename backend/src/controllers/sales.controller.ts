import { Request, Response, NextFunction } from 'express'
import * as salesService from '../services/sales.service'

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const { outlet_id, items, notes } = req.body
    const data = await salesService.createSale(Number(outlet_id), items, notes)
    res.status(201).json({ success: true, data })
  } catch (err) {
    next(err)
  }
}

export async function listByOutlet(req: Request, res: Response, next: NextFunction) {
  try {
    const limit  = Math.min(Number(req.query.limit  ?? 50), 200)
    const offset = Number(req.query.offset ?? 0)
    const data = await salesService.getSalesByOutlet(Number(req.params.outletId), { limit, offset })
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
}

export async function show(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await salesService.getSaleById(Number(req.params.id))
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
}
