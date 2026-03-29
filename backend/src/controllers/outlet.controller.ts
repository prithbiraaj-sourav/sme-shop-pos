import { Request, Response, NextFunction } from 'express'
import * as outletService from '../services/outlet.service'

export async function list(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await outletService.getAllOutlets()
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
}

export async function show(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await outletService.getOutletById(Number(req.params.id))
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
}

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await outletService.createOutlet(req.body)
    res.status(201).json({ success: true, data })
  } catch (err) {
    next(err)
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await outletService.updateOutlet(Number(req.params.id), req.body)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
}
