const { prisma } = require('../config/database');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

const RECORD_SELECT = {
  id: true,
  amount: true,
  type: true,
  category: true,
  notes: true,
  date: true,
  status: true,
  rejectionNote: true,
  approvedAt: true,
  createdAt: true,
  updatedAt: true,
  createdBy: {
    select: { id: true, name: true, email: true, role: true },
  },
  approvedBy: {
    select: { id: true, name: true, email: true },
  },
};

class RecordService {
  /**
   * Create a new financial record
   */
  async createRecord(data, userId) {
    const record = await prisma.financialRecord.create({
      data: {
        amount: data.amount,
        type: data.type,
        category: data.category,
        notes: data.notes || null,
        date: new Date(data.date),
        createdById: userId,
        status: 'PENDING',
      },
      select: RECORD_SELECT,
    });

    logger.info(`Record created: ${record.id} by user ${userId}`);
    return record;
  }

  /**
   * Get all records with filters and pagination
   */
  async getAllRecords({ page, limit, skip, type, status, category, startDate, endDate, sortBy, sortOrder }, requestingUser) {
    const where = { deletedAt: null };

    // VIEWERs can only see APPROVED records
    if (requestingUser.role === 'VIEWER') {
      where.status = 'APPROVED';
    } else if (status) {
      where.status = status;
    }

    // ANALYSTs can only see their own records + approved ones
    if (requestingUser.role === 'ANALYST') {
      where.OR = [
        { createdById: requestingUser.id },
        { status: 'APPROVED' },
      ];
      // Remove the top-level status filter for ANALYST since we use OR
      delete where.status;
      if (status) {
        where.OR = where.OR.map(cond => ({ ...cond, status }));
      }
    }

    if (type) where.type = type;
    if (category) where.category = { contains: category, mode: 'insensitive' };

    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }

    const orderBy = { [sortBy || 'createdAt']: sortOrder || 'desc' };

    const [records, total] = await Promise.all([
      prisma.financialRecord.findMany({ where, select: RECORD_SELECT, skip, take: limit, orderBy }),
      prisma.financialRecord.count({ where }),
    ]);

    return { records, total };
  }

  /**
   * Get a single record by ID
   */
  async getRecordById(id, requestingUser) {
    const record = await prisma.financialRecord.findFirst({
      where: { id, deletedAt: null },
      select: RECORD_SELECT,
    });

    if (!record) throw new AppError('Financial record not found', 404);

    // VIEWER can only see approved
    if (requestingUser.role === 'VIEWER' && record.status !== 'APPROVED') {
      throw new AppError('Access denied. You can only view approved records.', 403);
    }

    // ANALYST can only see own or approved
    if (requestingUser.role === 'ANALYST' &&
        record.status !== 'APPROVED' &&
        record.createdBy.id !== requestingUser.id) {
      throw new AppError('Access denied.', 403);
    }

    return record;
  }

  /**
   * Update a record (only if PENDING)
   */
  async updateRecord(id, data, requestingUser) {
    const record = await prisma.financialRecord.findFirst({
      where: { id, deletedAt: null },
    });

    if (!record) throw new AppError('Financial record not found', 404);

    if (record.status === 'APPROVED') {
      throw new AppError('Cannot update an approved record', 400);
    }

    // Non-admins can only update their own records
    if (requestingUser.role !== 'ADMIN' && record.createdById !== requestingUser.id) {
      throw new AppError('Access denied. You can only update your own records.', 403);
    }

    const updated = await prisma.financialRecord.update({
      where: { id },
      data: {
        ...(data.amount !== undefined && { amount: data.amount }),
        ...(data.type && { type: data.type }),
        ...(data.category && { category: data.category }),
        ...(data.notes !== undefined && { notes: data.notes }),
        ...(data.date && { date: new Date(data.date) }),
        // Reset to PENDING if it was rejected
        ...(record.status === 'REJECTED' && { status: 'PENDING', rejectionNote: null }),
      },
      select: RECORD_SELECT,
    });

    logger.info(`Record updated: ${id} by user ${requestingUser.id}`);
    return updated;
  }

  /**
   * Soft delete a record (ADMIN only)
   */
  async deleteRecord(id) {
    const record = await prisma.financialRecord.findFirst({ where: { id, deletedAt: null } });
    if (!record) throw new AppError('Financial record not found', 404);

    await prisma.financialRecord.update({
      where: { id },
      data: { deletedAt: new Date() },
    });

    logger.info(`Record soft-deleted: ${id}`);
    return true;
  }

  /**
   * Approve a record (ADMIN only)
   */
  async approveRecord(id, adminId) {
    const record = await prisma.financialRecord.findFirst({ where: { id, deletedAt: null } });
    if (!record) throw new AppError('Financial record not found', 404);

    if (record.status === 'APPROVED') {
      throw new AppError('Record is already approved', 400);
    }

    const updated = await prisma.financialRecord.update({
      where: { id },
      data: {
        status: 'APPROVED',
        approvedById: adminId,
        approvedAt: new Date(),
        rejectionNote: null,
      },
      select: RECORD_SELECT,
    });

    logger.info(`Record approved: ${id} by admin ${adminId}`);
    return updated;
  }

  /**
   * Reject a record (ADMIN only)
   */
  async rejectRecord(id, adminId, rejectionNote) {
    const record = await prisma.financialRecord.findFirst({ where: { id, deletedAt: null } });
    if (!record) throw new AppError('Financial record not found', 404);

    if (record.status === 'REJECTED') {
      throw new AppError('Record is already rejected', 400);
    }

    if (record.status === 'APPROVED') {
      throw new AppError('Cannot reject an already approved record. Delete it instead.', 400);
    }

    if (!rejectionNote || rejectionNote.trim().length < 5) {
      throw new AppError('A rejection note (min 5 characters) is required', 400);
    }

    const updated = await prisma.financialRecord.update({
      where: { id },
      data: {
        status: 'REJECTED',
        approvedById: adminId,
        approvedAt: new Date(),
        rejectionNote: rejectionNote.trim(),
      },
      select: RECORD_SELECT,
    });

    logger.info(`Record rejected: ${id} by admin ${adminId}`);
    return updated;
  }
}

module.exports = new RecordService();
