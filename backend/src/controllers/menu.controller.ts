import { Request, Response, NextFunction } from 'express'
import * as menuService from '../services/menu.service'

export async function listItems(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await menuService.getAllItems(req.query)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
}

export async function showItem(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await menuService.getItemById(Number(req.params.id))
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
}

export async function createItem(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await menuService.createItem(req.body)
    res.status(201).json({ success: true, data })
  } catch (err) {
    next(err)
  }
}

export async function updateItem(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await menuService.updateItem(Number(req.params.id), req.body)
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
}

export async function assignToOutlet(req: Request, res: Response, next: NextFunction) {
  try {
    const { outlet_id, menu_item_id, price_override } = req.body
    const data = await menuService.assignToOutlet(
      Number(outlet_id),
      Number(menu_item_id),
      price_override != null ? Number(price_override) : undefined
    )
    res.status(201).json({ success: true, data })
  } catch (err) {
    next(err)
  }
}

export async function unassignFromOutlet(req: Request, res: Response, next: NextFunction) {
  try {
    const { outletId, itemId } = req.params
    const data = await menuService.unassignFromOutlet(Number(outletId), Number(itemId))
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
}

export async function getOutletMenu(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await menuService.getOutletMenu(Number(req.params.outletId))
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
}

export async function getAllAssignments(req: Request, res: Response, next: NextFunction) {
  try {
    const data = await menuService.getAllAssignments()
    res.json({ success: true, data })
  } catch (err) {
    next(err)
  }
}
