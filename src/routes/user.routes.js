const express = require('express');
const router = express.Router();

const userController = require('../controllers/user.controller');
const { protect } = require('../middlewares/auth.middleware');
const { requireRole } = require('../middlewares/role.middleware');
const { validate } = require('../middlewares/validate.middleware');
const {
  updateRoleSchema,
  updateStatusSchema,
  updateUserSchema,
} = require('../validations/user.validation');

// All user routes require login + admin role
router.use(protect, requireRole('admin'));

router.get('/', userController.getAllUsers);
router.get('/:id', userController.getUserById);
router.patch('/:id', validate(updateUserSchema), userController.updateUser);
router.patch('/:id/role', validate(updateRoleSchema), userController.updateUserRole);
router.patch('/:id/status', validate(updateStatusSchema), userController.updateUserStatus);
router.delete('/:id', userController.deleteUser);

module.exports = router;