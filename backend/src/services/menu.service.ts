import * as menuRepo       from '../repositories/menuItem.repository';
import * as outletMenuRepo from '../repositories/outletMenu.repository';
import * as inventoryRepo  from '../repositories/inventory.repository';
import * as outletRepo     from '../repositories/outlet.repository';
import {
  MenuItem, OutletMenuView, AssignmentView, OutletMenuItem,
  CreateMenuItemBody, UpdateMenuItemBody,
} from '../types';

const mkErr = (msg: string, status: number): Error & { status: number } => {
  const e = new Error(msg) as Error & { status: number };
  e.status = status;
  return e;
};

export const getAllItems = (filters: { category?: string } = {}): Promise<MenuItem[]> =>
  menuRepo.findAll(filters);

export const getItemById = async (id: number): Promise<MenuItem> => {
  const item = await menuRepo.findById(id);
  if (!item) throw mkErr('Menu item not found', 404);
  return item;
};

export const createItem = (data: CreateMenuItemBody): Promise<MenuItem> =>
  menuRepo.create(data);

export const updateItem = async (id: number, data: UpdateMenuItemBody): Promise<MenuItem> => {
  await getItemById(id);
  const updated = await menuRepo.update(id, data);
  if (!updated) throw mkErr('Menu item not found', 404);
  return updated;
};

export const assignToOutlet = async (
  outletId: number,
  menuItemId: number,
  priceOverride?: number | null
): Promise<OutletMenuItem> => {
  const outlet = await outletRepo.findById(outletId);
  if (!outlet) throw mkErr('Outlet not found', 404);

  const item = await menuRepo.findById(menuItemId);
  if (!item) throw mkErr('Menu item not found', 404);

  const assignment = await outletMenuRepo.assign(outletId, menuItemId, priceOverride);
  await inventoryRepo.upsert(outletId, menuItemId, 0);
  return assignment;
};

export const unassignFromOutlet = async (
  outletId: number,
  menuItemId: number
): Promise<OutletMenuItem> => {
  const removed = await outletMenuRepo.unassign(outletId, menuItemId);
  if (!removed) throw mkErr('Assignment not found', 404);
  return removed;
};

export const getOutletMenu = async (outletId: number): Promise<OutletMenuView[]> => {
  const outlet = await outletRepo.findById(outletId);
  if (!outlet) throw mkErr('Outlet not found', 404);
  return outletMenuRepo.findByOutlet(outletId);
};

export const getAllAssignments = (): Promise<AssignmentView[]> =>
  outletMenuRepo.findAll();
