const { prisma } = require('../config/database');
const logger = require('../utils/logger');

class DashboardService {
  /**
   * Get full dashboard summary (only APPROVED records affect calculations)
   */
  async getSummary() {
    const [incomeAgg, expenseAgg, categorySummary, pendingCount, recentTransactions] = await Promise.all([
      // Total income (APPROVED only)
      prisma.financialRecord.aggregate({
        where: { status: 'APPROVED', type: 'INCOME', deletedAt: null },
        _sum: { amount: true },
        _count: true,
      }),

      // Total expenses (APPROVED only)
      prisma.financialRecord.aggregate({
        where: { status: 'APPROVED', type: 'EXPENSE', deletedAt: null },
        _sum: { amount: true },
        _count: true,
      }),

      // Category-wise totals (APPROVED only)
      prisma.financialRecord.groupBy({
        by: ['category', 'type'],
        where: { status: 'APPROVED', deletedAt: null },
        _sum: { amount: true },
        _count: true,
        orderBy: { _sum: { amount: 'desc' } },
      }),

      // Count of pending approvals
      prisma.financialRecord.count({
        where: { status: 'PENDING', deletedAt: null },
      }),

      // Recent 10 approved transactions
      prisma.financialRecord.findMany({
        where: { status: 'APPROVED', deletedAt: null },
        select: {
          id: true, amount: true, type: true, category: true,
          date: true, status: true, createdAt: true,
          createdBy: { select: { id: true, name: true } },
        },
        orderBy: { approvedAt: 'desc' },
        take: 10,
      }),
    ]);

    const totalIncome = parseFloat(incomeAgg._sum.amount || 0);
    const totalExpenses = parseFloat(expenseAgg._sum.amount || 0);
    const netBalance = totalIncome - totalExpenses;

    // Build category breakdown
    const categoryBreakdown = {};
    for (const row of categorySummary) {
      if (!categoryBreakdown[row.category]) {
        categoryBreakdown[row.category] = { income: 0, expense: 0, net: 0, count: 0 };
      }
      const amount = parseFloat(row._sum.amount || 0);
      categoryBreakdown[row.category][row.type.toLowerCase()] += amount;
      categoryBreakdown[row.category].count += row._count;
      categoryBreakdown[row.category].net =
        categoryBreakdown[row.category].income - categoryBreakdown[row.category].expense;
    }

    logger.debug('Dashboard summary fetched');

    return {
      summary: {
        totalIncome,
        totalExpenses,
        netBalance,
        incomeCount: incomeAgg._count,
        expenseCount: expenseAgg._count,
        pendingApprovals: pendingCount,
      },
      categoryBreakdown: Object.entries(categoryBreakdown).map(([category, data]) => ({
        category,
        ...data,
      })),
      recentTransactions,
    };
  }

  /**
   * Get income vs expense trend by month (last 12 months, APPROVED only)
   */
  async getMonthlyTrend() {
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
    twelveMonthsAgo.setDate(1);
    twelveMonthsAgo.setHours(0, 0, 0, 0);

    const records = await prisma.financialRecord.findMany({
      where: {
        status: 'APPROVED',
        deletedAt: null,
        date: { gte: twelveMonthsAgo },
      },
      select: { amount: true, type: true, date: true },
    });

    // Group by month
    const monthlyMap = {};
    for (const record of records) {
      const key = record.date.toISOString().slice(0, 7); // "YYYY-MM"
      if (!monthlyMap[key]) monthlyMap[key] = { month: key, income: 0, expense: 0, net: 0 };
      const amount = parseFloat(record.amount);
      if (record.type === 'INCOME') monthlyMap[key].income += amount;
      else monthlyMap[key].expense += amount;
      monthlyMap[key].net = monthlyMap[key].income - monthlyMap[key].expense;
    }

    return Object.values(monthlyMap).sort((a, b) => a.month.localeCompare(b.month));
  }

  /**
   * Get approval queue stats
   */
  async getApprovalStats() {
    const [pending, approved, rejected, total] = await Promise.all([
      prisma.financialRecord.count({ where: { status: 'PENDING', deletedAt: null } }),
      prisma.financialRecord.count({ where: { status: 'APPROVED', deletedAt: null } }),
      prisma.financialRecord.count({ where: { status: 'REJECTED', deletedAt: null } }),
      prisma.financialRecord.count({ where: { deletedAt: null } }),
    ]);

    return {
      total,
      pending,
      approved,
      rejected,
      approvalRate: total > 0 ? ((approved / total) * 100).toFixed(2) : '0.00',
      rejectionRate: total > 0 ? ((rejected / total) * 100).toFixed(2) : '0.00',
    };
  }
}

module.exports = new DashboardService();
