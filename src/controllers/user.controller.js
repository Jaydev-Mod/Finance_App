const userService = require('../services/user.service');
const { sendSuccess } = require('../utils/response.utils');

const getAllUsers = async (req, res, next) => {
  try {
    const { users, meta } = await userService.getAllUsers(req.query);
    sendSuccess(res, 200, 'Users fetched successfully', users, meta);
  } catch (error) {
    next(error);
  }
};

const getUserById = async (req, res, next) => {
  try {
    const user = await userService.getUserById(req.params.id);
    sendSuccess(res, 200, 'User fetched successfully', user);
  } catch (error) {
    next(error);
  }
};

const updateUser = async (req, res, next) => {
  try {
    const user = await userService.updateUser(req.params.id, req.body);
    sendSuccess(res, 200, 'User updated successfully', user);
  } catch (error) {
    next(error);
  }
};

const updateUserRole = async (req, res, next) => {
  try {
    const user = await userService.updateUserRole(
      req.params.id,
      req.body.role,
      req.user._id
    );
    sendSuccess(res, 200, 'User role updated successfully', user);
  } catch (error) {
    next(error);
  }
};

const updateUserStatus = async (req, res, next) => {
  try {
    const user = await userService.updateUserStatus(
      req.params.id,
      req.body.isActive,
      req.user._id
    );
    const msg = req.body.isActive ? 'User activated successfully' : 'User deactivated successfully';
    sendSuccess(res, 200, msg, user);
  } catch (error) {
    next(error);
  }
};

const deleteUser = async (req, res, next) => {
  try {
    await userService.deleteUser(req.params.id, req.user._id);
    sendSuccess(res, 200, 'User deleted successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllUsers,
  getUserById,
  updateUser,
  updateUserRole,
  updateUserStatus,
  deleteUser,
};