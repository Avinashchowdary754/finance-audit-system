const { verifyAccessToken } = require('../utils/jwt');
const { prisma } = require('../config/database');
const { errorResponse } = require('../utils/response');
const logger = require('../utils/logger');

/**
 * Authenticate request using JWT Bearer token
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return errorResponse(res, {
        statusCode: 401,
        message: 'Authentication required. Please provide a valid Bearer token.',
      });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return errorResponse(res, { statusCode: 401, message: 'Token not provided' });
    }

    // Verify token
    const decoded = verifyAccessToken(token);

    // Fetch fresh user from DB (ensures user is still active and not deleted)
    const user = await prisma.user.findFirst({
      where: {
        id: decoded.id,
        deletedAt: null,
        status: 'ACTIVE',
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
      },
    });

    if (!user) {
      return errorResponse(res, {
        statusCode: 401,
        message: 'User no longer exists or account is inactive',
      });
    }

    req.user = user;
    logger.debug(`Authenticated: ${user.email} [${user.role}]`);
    next();
  } catch (error) {
    if (error.statusCode === 401) {
      return errorResponse(res, { statusCode: 401, message: error.message });
    }
    logger.error(`Auth middleware error: ${error.message}`);
    return errorResponse(res, { statusCode: 500, message: 'Authentication error' });
  }
};

module.exports = { authenticate };
