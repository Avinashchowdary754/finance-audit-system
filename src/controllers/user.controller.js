const userService = require('../services/user.service');
const { successResponse, buildPaginationMeta, parsePagination } = require('../utils/response');

class UserController {
  /**
   * POST /api/v1/users
   * ADMIN: create a user with any role
   */
  async createUser(req, res, next) {
    try {
      const user = await userService.createUser(req.body);
      return successResponse(res, { statusCode: 201, message: 'User created successfully', data: { user } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/users
   */
  async getAllUsers(req, res, next) {
    try {
      const { page, limit, skip } = parsePagination(req.query);
      const { role, status, search } = req.query;

      const { users, total } = await userService.getAllUsers({ page, limit, skip, role, status, search });

      return successResponse(res, {
        message: 'Users retrieved',
        data: { users },
        meta: buildPaginationMeta({ page, limit, total }),
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/users/:id
   */
  async getUserById(req, res, next) {
    try {
      const user = await userService.getUserById(req.params.id);
      return successResponse(res, { message: 'User retrieved', data: { user } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/users/:id
   */
  async updateUser(req, res, next) {
    try {
      const user = await userService.updateUser(req.params.id, req.body);
      return successResponse(res, { message: 'User updated successfully', data: { user } });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/v1/users/:id
   */
  async deleteUser(req, res, next) {
    try {
      await userService.deleteUser(req.params.id, req.user.id);
      return successResponse(res, { message: 'User deleted successfully' });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new UserController();
