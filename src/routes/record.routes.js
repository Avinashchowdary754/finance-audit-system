const express = require('express');
const router = express.Router();
const recordController = require('../controllers/record.controller');
const { authenticate } = require('../middleware/auth.middleware');
const { authorize, authorizeMinRole } = require('../middleware/role.middleware');
const { validate } = require('../middleware/validate.middleware');
const {
  createRecordSchema,
  updateRecordSchema,
  recordFilterSchema,
} = require('../validators/record.validator');

router.use(authenticate);

/**
 * @swagger
 * tags:
 *   name: Records
 *   description: Financial record management
 */

/**
 * @swagger
 * /records:
 *   post:
 *     summary: Create a new financial record (ADMIN, ANALYST)
 *     tags: [Records]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount, type, category, date]
 *             properties:
 *               amount: { type: number, example: 5000.00 }
 *               type: { type: string, enum: [INCOME, EXPENSE] }
 *               category: { type: string, example: "Sales Revenue" }
 *               notes: { type: string, example: "Q1 client payment" }
 *               date: { type: string, format: date, example: "2024-03-15" }
 *     responses:
 *       201:
 *         description: Record created with PENDING status
 */
router.post(
  '/',
  authorize('ADMIN', 'ANALYST'),
  validate(createRecordSchema),
  recordController.createRecord
);

/**
 * @swagger
 * /records:
 *   get:
 *     summary: Get all financial records (filtered by role)
 *     tags: [Records]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: type
 *         schema: { type: string, enum: [INCOME, EXPENSE] }
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [PENDING, APPROVED, REJECTED] }
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *       - in: query
 *         name: startDate
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: endDate
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: sortBy
 *         schema: { type: string, enum: [date, amount, createdAt], default: createdAt }
 *       - in: query
 *         name: sortOrder
 *         schema: { type: string, enum: [asc, desc], default: desc }
 *     responses:
 *       200:
 *         description: Paginated list of records
 */
router.get(
  '/',
  validate(recordFilterSchema, 'query'),
  recordController.getAllRecords
);

/**
 * @swagger
 * /records/{id}:
 *   get:
 *     summary: Get a single record by ID
 *     tags: [Records]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Record found
 *       404:
 *         description: Record not found
 */
router.get('/:id', recordController.getRecordById);

/**
 * @swagger
 * /records/{id}:
 *   patch:
 *     summary: Update record (only if PENDING; ADMIN or record owner)
 *     tags: [Records]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount: { type: number }
 *               type: { type: string, enum: [INCOME, EXPENSE] }
 *               category: { type: string }
 *               notes: { type: string }
 *               date: { type: string, format: date }
 *     responses:
 *       200:
 *         description: Record updated
 *       400:
 *         description: Cannot update approved record
 */
router.patch(
  '/:id',
  authorize('ADMIN', 'ANALYST'),
  validate(updateRecordSchema),
  recordController.updateRecord
);

/**
 * @swagger
 * /records/{id}:
 *   delete:
 *     summary: Soft delete a record (ADMIN only)
 *     tags: [Records]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Record deleted
 */
router.delete('/:id', authorize('ADMIN'), recordController.deleteRecord);

/**
 * @swagger
 * /records/{id}/approve:
 *   patch:
 *     summary: Approve a record (ADMIN only)
 *     tags: [Records]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Record approved
 */
router.patch('/:id/approve', authorize('ADMIN'), recordController.approveRecord);

/**
 * @swagger
 * /records/{id}/reject:
 *   patch:
 *     summary: Reject a record (ADMIN only)
 *     tags: [Records]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [rejectionNote]
 *             properties:
 *               rejectionNote:
 *                 type: string
 *                 example: "Amount does not match invoice #1234"
 *     responses:
 *       200:
 *         description: Record rejected
 */
router.patch('/:id/reject', authorize('ADMIN'), recordController.rejectRecord);

module.exports = router;
