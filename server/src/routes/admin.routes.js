const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { protect, authorize } = require('../middlewares/auth.middleware');

// Niche ke saare routes sirf ADMIN access kar sakta hai
router.use(protect, authorize('ADMIN'));

router.get('/stats', adminController.getSystemStats);
router.get('/users', adminController.getAllUsers);
router.patch('/users/:userId/block', adminController.toggleBlockUser);

module.exports = router;

