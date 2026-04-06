const dashboardService = require('../services/dashboard.service');
const { successResponse } = require('../utils/response');

class DashboardController {
  /**
   * GET /api/v1/dashboard/summary
   */
  async getSummary(req, res, next) {
    try {
      const data = await dashboardService.getSummary();
      return successResponse(res, { message: 'Dashboard summary retrieved', data });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/dashboard/monthly-trend
   */
  async getMonthlyTrend(req, res, next) {
    try {
      const trend = await dashboardService.getMonthlyTrend();
      return successResponse(res, {
        message: 'Monthly trend retrieved',
        data: { trend },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/dashboard/approval-stats
   * ADMIN / ANALYST only
   */
  async getApprovalStats(req, res, next) {
    try {
      const stats = await dashboardService.getApprovalStats();
      return successResponse(res, {
        message: 'Approval statistics retrieved',
        data: { stats },
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new DashboardController();
