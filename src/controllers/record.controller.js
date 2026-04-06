const recordService = require('../services/record.service');
const { successResponse, buildPaginationMeta, parsePagination } = require('../utils/response');

class RecordController {
  /**
   * POST /api/v1/records
   */
  async createRecord(req, res, next) {
    try {
      const record = await recordService.createRecord(req.body, req.user.id);
      return successResponse(res, {
        statusCode: 201,
        message: 'Financial record created successfully',
        data: { record },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/records
   */
  async getAllRecords(req, res, next) {
    try {
      const { page, limit, skip } = parsePagination(req.query);
      const filters = {
        page, limit, skip,
        type: req.query.type,
        status: req.query.status,
        category: req.query.category,
        startDate: req.query.startDate,
        endDate: req.query.endDate,
        sortBy: req.query.sortBy,
        sortOrder: req.query.sortOrder,
      };

      const { records, total } = await recordService.getAllRecords(filters, req.user);

      return successResponse(res, {
        message: 'Records retrieved',
        data: { records },
        meta: buildPaginationMeta({ page, limit, total }),
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/records/:id
   */
  async getRecordById(req, res, next) {
    try {
      const record = await recordService.getRecordById(req.params.id, req.user);
      return successResponse(res, { message: 'Record retrieved', data: { record } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/records/:id
   */
  async updateRecord(req, res, next) {
    try {
      const record = await recordService.updateRecord(req.params.id, req.body, req.user);
      return successResponse(res, { message: 'Record updated successfully', data: { record } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/v1/records/:id  (ADMIN only)
   */
  async deleteRecord(req, res, next) {
    try {
      await recordService.deleteRecord(req.params.id);
      return successResponse(res, { message: 'Record deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/records/:id/approve  (ADMIN only)
   */
  async approveRecord(req, res, next) {
    try {
      const record = await recordService.approveRecord(req.params.id, req.user.id);
      return successResponse(res, { message: 'Record approved successfully', data: { record } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/records/:id/reject  (ADMIN only)
   */
  async rejectRecord(req, res, next) {
    try {
      const { rejectionNote } = req.body;
      const record = await recordService.rejectRecord(req.params.id, req.user.id, rejectionNote);
      return successResponse(res, { message: 'Record rejected', data: { record } });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new RecordController();
