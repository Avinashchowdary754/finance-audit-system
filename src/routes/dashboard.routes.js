const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboard.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize, authorizeMinRole } = require('../middleware/role.middleware');

router.use(authenticate);

/**
 * @swagger
 * tags:
 *   name: Dashboard
 *   description: Financial dashboard and analytics
 */

/**
 * @swagger
 * /dashboard/summary:
 *   get:
 *     summary: Get full dashboard summary (all roles)
 *     tags: [Dashboard]
 *     description: |
 *       Returns total income, total expenses, net balance, category breakdown,
 *       recent transactions, and pending approval count.
 *       **Only APPROVED records affect calculations.**
 *     responses:
 *       200:
 *         description: Dashboard data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data:
 *                   type: object
 *                   properties:
 *                     summary:
 *                       type: object
 *                       properties:
 *                         totalIncome: { type: number }
 *                         totalExpenses: { type: number }
 *                         netBalance: { type: number }
 *                         pendingApprovals: { type: integer }
 */
router.get('/summary', dashboardController.getSummary);

/**
 * @swagger
 * /dashboard/monthly-trend:
 *   get:
 *     summary: Get income vs expense monthly trend (last 12 months)
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: Monthly trend data
 */
router.get('/monthly-trend', dashboardController.getMonthlyTrend);

/**
 * @swagger
 * /dashboard/approval-stats:
 *   get:
 *     summary: Get approval queue statistics (ADMIN, ANALYST)
 *     tags: [Dashboard]
 *     responses:
 *       200:
 *         description: Approval stats
 */
router.get(
  '/approval-stats',
  authorize('ADMIN', 'ANALYST'),
  dashboardController.getApprovalStats
);

module.exports = router;
