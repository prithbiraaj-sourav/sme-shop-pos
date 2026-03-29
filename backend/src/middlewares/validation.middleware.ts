import { body, param, validationResult, ValidationChain } from 'express-validator'
import { Request, Response, NextFunction } from 'express'

function check(rules: ValidationChain[]) {
  return [
    ...rules,
    (req: Request, res: Response, next: NextFunction) => {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array().map((e) => ({ field: e.type, message: e.msg })),
        })
        return
      }
      next()
    },
  ]
}

export const outletRules = check([
  body('name').trim().notEmpty().withMessage('name is required'),
  body('location').optional().trim(),
])

export const menuItemRules = check([
  body('name').trim().notEmpty().withMessage('name is required'),
  body('base_price').isFloat({ min: 0 }).withMessage('base_price must be >= 0'),
  body('category').optional().trim(),
  body('description').optional().trim(),
])

export const assignRules = check([
  body('outlet_id').isInt({ min: 1 }).withMessage('outlet_id must be a positive int'),
  body('menu_item_id').isInt({ min: 1 }).withMessage('menu_item_id must be a positive int'),
  body('price_override')
    .optional({ nullable: true })
    .isFloat({ min: 0 })
    .withMessage('price_override must be >= 0'),
])

export const inventoryRules = check([
  body('menu_item_id').isInt({ min: 1 }).withMessage('menu_item_id must be a positive int'),
  body('quantity').isInt({ min: 0 }).withMessage('quantity must be >= 0'),
])

export const saleRules = check([
  body('outlet_id').isInt({ min: 1 }).withMessage('outlet_id must be a positive int'),
  body('items').isArray({ min: 1 }).withMessage('items must be a non-empty array'),
  body('items.*.menu_item_id').isInt({ min: 1 }).withMessage('menu_item_id required per item'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('quantity must be >= 1 per item'),
  body('notes').optional().trim(),
])

export const idParam = check([
  param('id').isInt({ min: 1 }).withMessage('id must be a positive int'),
])

export const outletIdParam = check([
  param('outletId').isInt({ min: 1 }).withMessage('outletId must be a positive int'),
])
