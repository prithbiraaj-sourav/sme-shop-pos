import * as inventoryRepo  from '../repositories/inventory.repository';
import * as outletRepo     from '../repositories/outlet.repository';
import * as outletMenuRepo from '../repositories/outletMenu.repository';
import { InventoryRow } from '../types';

const mkErr = (msg: string, status: number): Error & { status: number } => {
  const e = new Error(msg) as Error & { status: number };
  e.status = status;
  return e;
};

export const getOutletInventory = async (outletId: number): Promise<InventoryRow[]> => {
  const outlet = await outletRepo.findById(outletId);
  if (!outlet) throw mkErr('Outlet not found', 404);
  return inventoryRepo.findByOutlet(outletId);
};

export const setStock = async (
  outletId: number,
  menuItemId: number,
  quantity: number
): Promise<{ id: number; outlet_id: number; menu_item_id: number; quantity: number; updated_at: Date }> => {
  if (quantity < 0) throw mkErr('Quantity cannot be negative', 400);

  const menu    = await outletMenuRepo.findByOutlet(outletId);
  const assigned = menu.find((m) => m.menu_item_id === menuItemId);
  if (!assigned) throw mkErr('Menu item is not assigned to this outlet', 404);

  return inventoryRepo.upsert(outletId, menuItemId, quantity);
};
