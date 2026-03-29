import * as outletRepo from '../repositories/outlet.repository';
import { Outlet, CreateOutletBody, UpdateOutletBody } from '../types';

const notFound = (): Error & { status: number } => {
  const e = new Error('Outlet not found') as Error & { status: number };
  e.status = 404;
  return e;
};

export const getAllOutlets = (): Promise<Outlet[]> => outletRepo.findAll();

export const getOutletById = async (id: number): Promise<Outlet> => {
  const outlet = await outletRepo.findById(id);
  if (!outlet) throw notFound();
  return outlet;
};

export const createOutlet = (data: CreateOutletBody): Promise<Outlet> =>
  outletRepo.create(data);

export const updateOutlet = async (id: number, data: UpdateOutletBody): Promise<Outlet> => {
  await getOutletById(id);
  const updated = await outletRepo.update(id, data);
  if (!updated) throw notFound();
  return updated;
};
