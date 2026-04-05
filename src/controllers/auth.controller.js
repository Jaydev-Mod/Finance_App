const authService = require('../services/auth.service');
const { sendSuccess } = require('../utils/response.utils');

const register = async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    sendSuccess(res, 201, 'User registered successfully', result);
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const result = await authService.login(req.body);
    sendSuccess(res, 200, 'Login successful', result);
  } catch (error) {
    next(error);
  }
};

const getMe = async (req, res, next) => {
  try {
    const user = await authService.getMe(req.user._id);
    sendSuccess(res, 200, 'User fetched successfully', user);
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe };