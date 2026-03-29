import { Router } from 'express'
import * as outlets    from '../controllers/outlet.controller'
import * as menu       from '../controllers/menu.controller'
import * as inventory  from '../controllers/inventory.controller'
import * as sales      from '../controllers/sales.controller'
import * as reports    from '../controllers/reporting.controller'
import * as v          from '../middlewares/validation.middleware'

const router = Router()

router.get   ('/outlets',          outlets.list)
router.get   ('/outlets/:id',      v.idParam, outlets.show)
router.post  ('/outlets',          v.outletRules, outlets.create)
router.patch ('/outlets/:id',      v.idParam, outlets.update)

router.get   ('/menu-items',       menu.listItems)
router.get   ('/menu-items/:id',   v.idParam, menu.showItem)
router.post  ('/menu-items',       v.menuItemRules, menu.createItem)
router.patch ('/menu-items/:id',   v.idParam, menu.updateItem)

router.get   ('/assignments',                          menu.getAllAssignments)
router.post  ('/assignments',                          v.assignRules, menu.assignToOutlet)
router.delete('/assignments/:outletId/:itemId',        menu.unassignFromOutlet)
router.get   ('/outlets/:outletId/menu',               v.outletIdParam, menu.getOutletMenu)

router.get   ('/outlets/:outletId/inventory',          v.outletIdParam, inventory.getByOutlet)
router.put   ('/outlets/:outletId/inventory',          v.outletIdParam, v.inventoryRules, inventory.setStock)

router.post  ('/sales',                                v.saleRules, sales.create)
router.get   ('/sales/:id',                            v.idParam, sales.show)
router.get   ('/outlets/:outletId/sales',              v.outletIdParam, sales.listByOutlet)

router.get   ('/reports/revenue',                      reports.revenueByOutlet)
router.get   ('/reports/summary',                      reports.summary)
router.get   ('/reports/top-items',                    reports.topItemsAllOutlets)
router.get   ('/reports/top-items/:outletId',          reports.topItemsByOutlet)

export default router
