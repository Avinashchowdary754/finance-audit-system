const bcrypt = require('bcryptjs');
const { prisma } = require('../config/database');
const { generateAccessToken, generateRefreshToken } = require('../utils/jwt');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

class AuthService {
  /**
   * Register a new user (self-registration as VIEWER)
   */
  async register(data) {
    const { name, email, password } = data;

    // Check if email already exists
    const existing = await prisma.user.findFirst({ where: { email, deletedAt: null } });
    if (existing) {
      throw new AppError('Email is already registered', 409);
    }

    const hashedPassword = await bcrypt.hash(password, parseInt(process.env.BCRYPT_SALT_ROUNDS) || 12);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: 'VIEWER', // Self-registration always creates VIEWER
      },
      select: { id: true, name: true, email: true, role: true, status: true, createdAt: true },
    });

    logger.info(`New user registered: ${email}`);
    return this._generateTokens(user);
  }

  /**
   * Login
   */
  async login(email, password) {
    const user = await prisma.user.findFirst({
      where: { email, deletedAt: null },
    });

    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    if (user.status === 'INACTIVE') {
      throw new AppError('Your account has been deactivated. Please contact an administrator.', 403);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      throw new AppError('Invalid email or password', 401);
    }

    const { password: _, ...userWithoutPassword } = user;
    logger.info(`User logged in: ${email}`);
    return this._generateTokens(userWithoutPassword);
  }

  /**
   * Get current user profile
   */
  async getProfile(userId) {
    const user = await prisma.user.findFirst({
      where: { id: userId, deletedAt: null },
      select: {
        id: true, name: true, email: true, role: true,
        status: true, createdAt: true, updatedAt: true,
        _count: { select: { records: true } },
      },
    });

    if (!user) throw new AppError('User not found', 404);
    return user;
  }

  /**
   * Generate tokens helper
   */
  _generateTokens(user) {
    const payload = { id: user.id, email: user.email, role: user.role };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
      tokens: { accessToken, refreshToken },
    };
  }
}

module.exports = new AuthService();
