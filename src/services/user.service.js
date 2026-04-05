const { User } = require('../models/User');
const { AppError, NotFoundError } = require('../utils/errors.utils');

// Get all users with optional filters
const getAllUsers = async (query = {}) => {
  const { role, isActive, page = 1, limit = 10 } = query;

  const filter = {};
  if (role) filter.role = role;
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const skip = (page - 1) * limit;

  const [users, total] = await Promise.all([
    User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit)),
    User.countDocuments(filter),
  ]);

  return {
    users,
    meta: {
      total,
      page: Number(page),
      limit: Number(limit),
      totalPages: Math.ceil(total / limit),
    },
  };
};

// Get single user by ID
const getUserById = async (id) => {
  const user = await User.findById(id).select('-password');
  if (!user) throw new NotFoundError('User not found');
  return user;
};

// Update user basic info (name, email)
const updateUser = async (id, updates) => {
  // Check email uniqueness if email is being updated
  if (updates.email) {
    const existing = await User.findOne({
      email: updates.email,
      _id: { $ne: id },
    });
    if (existing) throw new AppError('Email already in use', 409);
  }

  const user = await User.findByIdAndUpdate(
    id,
    updates,
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) throw new NotFoundError('User not found');
  return user;
};

// Update user role
const updateUserRole = async (id, role, requestingUserId) => {
  // Prevent admin from demoting themselves
  if (id.toString() === requestingUserId.toString()) {
    throw new AppError('You cannot change your own role', 400);
  }

  const user = await User.findByIdAndUpdate(
    id,
    { role },
    { new: true, runValidators: true }
  ).select('-password');

  if (!user) throw new NotFoundError('User not found');
  return user;
};

// Activate or deactivate a user
const updateUserStatus = async (id, isActive, requestingUserId) => {
  // Prevent admin from deactivating themselves
  if (id.toString() === requestingUserId.toString()) {
    throw new AppError('You cannot change your own status', 400);
  }

  const user = await User.findByIdAndUpdate(
    id,
    { isActive },
    { new: true }
  ).select('-password');

  if (!user) throw new NotFoundError('User not found');
  return user;
};

// Soft delete a user
const deleteUser = async (id, requestingUserId) => {
  if (id.toString() === requestingUserId.toString()) {
    throw new AppError('You cannot delete your own account', 400);
  }

  const user = await User.findByIdAndUpdate(
    id,
    { isActive: false },
    { new: true }
  ).select('-password');

  if (!user) throw new NotFoundError('User not found');
  return user;
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  updateUserRole,
  updateUserStatus,
  deleteUser,
};