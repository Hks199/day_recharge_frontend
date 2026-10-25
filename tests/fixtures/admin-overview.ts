export function adminOverviewFixture(days = 1) {
  const totals = (amountMinor: number, count: number) => ({
    all: { amountMinor: amountMinor * 80, count: count * 80 },
    period: { amountMinor: amountMinor * days, count: count * days },
    previous: { amountMinor: amountMinor * days - 1000, count },
    month: { amountMinor: amountMinor * 24, count: count * 24 },
  });
  return {
    generatedAt: "2026-10-24T17:30:00.000Z",
    days,
    timezone: "Asia/Kolkata",
    sales: totals(719400, 43),
    earnings: totals(11243, 43),
    collections: totals(80000, 2),
    houseProfitMinor: null,
    actions: { pending: 2, funding: 1, complaints: 1 },
    sellers: [
      {
        _id: "eeeeeeeeeeeeeeeeeeeeeeee",
        name: "Ravi Retailer",
        email: "ravi@example.com",
        role: "RETAILER",
        salesMinor: 719400 * days,
        count: 43 * days,
      },
    ],
    serviceSales: [
      { _id: "MOBILE", salesMinor: 719400 * days, count: 43 * days },
    ],
    roleSales: [
      { _id: "RETAILER", salesMinor: 700000 * days },
      { _id: "DISTRIBUTOR", salesMinor: 19400 * days },
    ],
    users: [
      { _id: "SUPER_ADMIN", total: 1, active: 1, balanceMinor: 0 },
      { _id: "DISTRIBUTOR", total: 2, active: 2, balanceMinor: 6900000 },
      { _id: "RETAILER", total: 43, active: 42, balanceMinor: 1680000 },
    ],
    recent: [
      {
        _id: "dddddddddddddddddddddddd",
        name: "Ravi Retailer",
        serviceType: "MOBILE",
        amountMinor: 18900,
        status: "SUCCESS",
        createdAt: "2026-10-24T16:30:00.000Z",
      },
    ],
    trend: [960000, 480000, 800000, 700000, 1650000, 1450000, 800000].map(
      (amount, i) => ({
        date: `2026-10-${18 + i}`,
        salesMinor: [480000, 700000, 690000, 740000, 1110000, 590000, 719400][
          i
        ],
        collectionMinor: amount,
      }),
    ),
  };
}
