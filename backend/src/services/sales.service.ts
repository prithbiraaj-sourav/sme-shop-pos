import pool from '../config/database';
import * as salesRepo      from '../repositories/sales.repository';
import * as inventoryRepo  from '../repositories/inventory.repository';
import * as outletMenuRepo from '../repositories/outletMenu.repository';
import * as outletRepo     from '../repositories/outlet.repository';
import { SaleWithItems, SaleItemInput } from '../types';

const mkErr = (msg: string, status: number): Error & { status: number } => {
  const e = new Error(msg) as Error & { status: number };
  e.status = status;
  return e;
};

export const createSale = async (
  outletId: number,
  itemsInput: SaleItemInput[],
  notes?: string
): Promise<SaleWithItems> => {
  const outlet = await outletRepo.findById(outletId);
  if (!outlet) throw mkErr('Outlet not found', 404);

  const assignedMenu = await outletMenuRepo.findByOutlet(outletId);
  const menuMap = Object.fromEntries(
    assignedMenu.map((m) => [m.menu_item_id, m])
  );

  // Pre-transaction validation
  for (const it of itemsInput) {
    const entry = menuMap[it.menu_item_id];
    if (!entry) throw mkErr(`Item ${it.menu_item_id} is not on the menu for this outlet`, 422);
    if (!entry.is_available) throw mkErr(`Item "${entry.name}" is currently unavailable`, 422);
    if (!Number.isInteger(it.quantity) || it.quantity < 1)
      throw mkErr(`Invalid quantity for item ${it.menu_item_id}`, 400);
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const receiptNumber = await salesRepo.nextReceiptNumber(outletId, client);

    // Sort by menu_item_id to prevent deadlocks on concurrent transactions
    const sorted = [...itemsInput].sort((a, b) => a.menu_item_id - b.menu_item_id);

    let totalAmount = 0;
    const resolvedItems: Array<{ menu_item_id: number; quantity: number; unit_price: number }> = [];

    for (const it of sorted) {
      const entry     = menuMap[it.menu_item_id];
      const unitPrice = parseFloat(entry.effective_price);
      await inventoryRepo.deductStock(outletId, it.menu_item_id, it.quantity, client);
      resolvedItems.push({ menu_item_id: it.menu_item_id, quantity: it.quantity, unit_price: unitPrice });
      totalAmount += unitPrice * it.quantity;
    }

    const sale = await salesRepo.createSale(outletId, receiptNumber, totalAmount.toFixed(2), notes, client);
    await salesRepo.createSaleItems(sale.id, resolvedItems, client);

    await client.query('COMMIT');

    // Re-fetch after commit so item_name and outlet_name come through the JOIN
    const full = await salesRepo.findById(sale.id);
    return full!;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

export const getSalesByOutlet = async (
  outletId: number,
  options: { limit?: number; offset?: number } = {}
): Promise<SaleWithItems[]> => {
  const outlet = await outletRepo.findById(outletId);
  if (!outlet) throw mkErr('Outlet not found', 404);
  return salesRepo.findByOutlet(outletId, options);
};

export const getSaleById = async (saleId: number): Promise<SaleWithItems> => {
  const sale = await salesRepo.findById(saleId);
  if (!sale) throw mkErr('Sale not found', 404);
  return sale;
};
