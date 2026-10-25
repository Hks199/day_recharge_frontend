import { z } from "zod";

const total = z.object({
  amountMinor: z.number().int(),
  count: z.number().int(),
});
const periods = z.object({
  all: total,
  period: total,
  previous: total,
  month: total,
});
const sale = z.object({
  _id: z.string(),
  salesMinor: z.number().int(),
  count: z.number().int(),
});
export const adminOverviewSchema = z.object({
  generatedAt: z.string(),
  days: z.number(),
  timezone: z.string(),
  sales: periods,
  earnings: periods,
  collections: periods,
  houseProfitMinor: z.number().nullable(),
  actions: z.object({
    pending: z.number(),
    funding: z.number(),
    complaints: z.number(),
  }),
  sellers: z.array(
    sale.extend({ name: z.string(), email: z.string(), role: z.string() }),
  ),
  serviceSales: z.array(sale),
  roleSales: z.array(
    z.object({ _id: z.string(), salesMinor: z.number().int() }),
  ),
  users: z.array(
    z.object({
      _id: z.string(),
      total: z.number(),
      active: z.number(),
      balanceMinor: z.number().int(),
    }),
  ),
  recent: z.array(
    z.object({
      _id: z.string(),
      name: z.string(),
      serviceType: z.string(),
      amountMinor: z.number().int(),
      status: z.string(),
      createdAt: z.string(),
    }),
  ),
  trend: z.array(
    z.object({
      date: z.string(),
      salesMinor: z.number().int(),
      collectionMinor: z.number().int(),
    }),
  ),
});
export type AdminOverview = z.infer<typeof adminOverviewSchema>;
