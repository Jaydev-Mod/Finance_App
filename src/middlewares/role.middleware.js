const { ForbiddenError } = require('../utils/errors.utils');

const requireRole = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ForbiddenError('Access denied'));
    }
    if (!roles.includes(req.user.role)) {
      return next(
        new ForbiddenError(
          `Role '${req.user.role}' is not authorized to perform this action`
        )
      );
    }
    next();
  };
};

module.exports = { requireRole };