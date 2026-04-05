const { verifyToken } = require('../utils/jwt.utils');
const { User } = require('../models/User');
const { UnauthorizedError } = require('../utils/errors.utils');

const protect = async (req, res, next) => {
  try {
    // Check header exists
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new UnauthorizedError('No token provided'));
    }

    // Extract and verify token
    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    // Check user still exists and is active
    const user = await User.findById(decoded.id);
    if (!user) {
      return next(new UnauthorizedError('User no longer exists'));
    }
    if (!user.isActive) {
      return next(new UnauthorizedError('Your account has been deactivated'));
    }

    // Attach user to request
    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return next(new UnauthorizedError('Invalid token'));
    }
    if (error.name === 'TokenExpiredError') {
      return next(new UnauthorizedError('Token has expired'));
    }
    next(error);
  }
};

module.exports = { protect };