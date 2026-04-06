const bcrypt = require('bcryptjs');
const { prisma } = require('../config/database');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

const USER_SELECT = {
  id: true, name: true, email: true, role: true,
  status: true, createdAt: true, updatedAt: true,
  _count: { select: { records: true } },
};

class UserService {
  /**
   * Create a user (ADMIN only)
   */
  async createUser(data) {
    const { name, email, password, role, status } = data;

    const existing = await prisma.user.findFirst({ where: { email, deletedAt: null } });
    if (existing) throw new AppError('Email is already registered', 409);

    const hashedPassword = await bcrypt.hash(password, parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12);

    const user = await prisma.user.create({
      data: { name, email, password: hashedPassword, role, status: status || 'ACTIVE' },
      select: USER_SELECT,
    });

    logger.info(`Admin created user: ${email} [${role}]`);
    return user;
  }

  /**
   * Get all users with pagination
   */
  async getAllUsers({ page, limit, skip, role, status, search }) {
    const where = {
      deletedAt: null,
      ...(role && { role }),
      ...(status && { status }),
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [users, total] = await Promise.all([
      prisma.user.findMany({ where, select: USER_SELECT, skip, take: limit, orderBy: { createdAt: 'desc' } }),
      prisma.user.count({ where }),
    ]);

    return { users, total };
  }

  /**
   * Get user by ID
   */
  async getUserById(id) {
    const user = await prisma.user.findFirst({ where: { id, deletedAt: null }, select: USER_SELECT });
    if (!user) throw new AppError('User not found', 404);
    return user;
  }

  /**
   * Update user
   */
  async updateUser(id, data) {
    await this.getUserById(id); // ensure exists

    const updated = await prisma.user.update({
      where: { id },
      data,
      select: USER_SELECT,
    });

    logger.info(`User updated: ${id}`);
    return updated;
  }

  /**
   * Soft delete user
   */
  async deleteUser(id, requestingUserId) {
    if (id === requestingUserId) {
      throw new AppError('You cannot delete your own account', 400);
    }

    await this.getUserById(id);

    await prisma.user.update({
      where: { id },
      data: { deletedAt: new Date(), status: 'INACTIVE' },
    });

    logger.info(`User soft-deleted: ${id}`);
    return true;
  }
}

module.exports = new UserService();
