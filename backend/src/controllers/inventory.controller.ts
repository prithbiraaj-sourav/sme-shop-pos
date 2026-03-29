import { Request, Response, NextFunction } from 'express'
import * as inventoryService from '../services/inventory.service'

export async function getByOutlet(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await inventoryService.getOutletInventory(Number(req.params.outletId))
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
}

export async function setStock(req: Request, res: Response, next: NextFunction) {
  try {
    const { menu_item_id, quantity } = req.body
    const data = await inventoryService.setStock(
      Number(req.params.outletId),
      Number(menu_item_id),
      Number(quantity)
    )
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
}
