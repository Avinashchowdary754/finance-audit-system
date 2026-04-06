const { errorResponse } = require('../utils/response');

/**
 * Role hierarchy (higher number = more privileges)
 */
const ROLE_HIERARCHY = {
  VIEWER: 1,
  ANALYST: 2,
  ADMIN: 3,
};

/**
 * Authorize middleware - restrict access to specific roles
 * @param {...string} roles - allowed roles
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, { statusCode: 401, message: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return errorResponse(res, {
        statusCode: 403,
        message: `Access denied. Required roles: ${roles.join(', ')}. Your role: ${req.user.role}`,
      });
    }

    next();
  };
};

/**
 * Authorize middleware - minimum role level required
 * @param {string} minimumRole - minimum role required
 */
const authorizeMinRole = (minimumRole) => {
  return (req, res, next) => {
    if (!req.user) {
      return errorResponse(res, { statusCode: 401, message: 'Authentication required' });
    }

    const userLevel = ROLE_HIERARCHY[req.user.role] || 0;
    const requiredLevel = ROLE_HIERARCHY[minimumRole] || 0;

    if (userLevel < requiredLevel) {
      return errorResponse(res, {
        statusCode: 403,
        message: `Access denied. Minimum required role: ${minimumRole}`,
      });
    }

    next();
  };
};

/**
 * Check if user is the owner of a resource or is ADMIN
 */
const authorizeOwnerOrAdmin = (getOwnerId) => {
  return async (req, res, next) => {
    try {
      if (req.user.role === 'ADMIN') return next();

      const ownerId = await getOwnerId(req);
      if (ownerId === req.user.id) return next();

      return errorResponse(res, {
        statusCode: 403,
        message: 'Access denied. You can only modify your own resources.',
      });
    } catch (error) {
      return errorResponse(res, { statusCode: 500, message: 'Authorization error' });
    }
  };
};

module.exports = { authorize, authorizeMinRole, authorizeOwnerOrAdmin };
