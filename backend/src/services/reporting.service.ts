import * as reportingRepo from '../repositories/reporting.repository';
import * as outletRepo    from '../repositories/outlet.repository';
import { RevenueByOutletRow, OutletTopItems, SalesSummary, DateRangeQuery } from '../types';

export const getRevenueByOutlet = (filters: DateRangeQuery = {}): Promise<RevenueByOutletRow[]> =>
  reportingRepo.revenueByOutlet(filters);

export const getTopItemsByOutlet = async (
  outletId: number,
  limit = 5
): Promise<OutletTopItems> => {
  const outlet = await outletRepo.findById(outletId);
  if (!outlet) {
    const e = new Error('Outlet not found') as Error & { status: number };
    e.status = 404;
    throw e;
  }
  const items = await reportingRepo.topSellingItemsByOutlet(outletId, limit);
  return { outlet_id: outlet.id, outlet_name: outlet.name, top_items: items };
};

export const getTopItemsAllOutlets = (limit = 5): Promise<OutletTopItems[]> =>
  reportingRepo.topSellingItemsAllOutlets(limit);

export const getSalesSummary = (filters: DateRangeQuery = {}): Promise<SalesSummary> =>
  reportingRepo.salesSummary(filters);
