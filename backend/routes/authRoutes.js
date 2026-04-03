const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  register, login, getProfile, createAdmin, getAllAdmins, deleteAdmin, seedAdmin
} = require('../controllers/authController');
const { protect, adminOnly } = require('../middleware/auth');

// Public
router.post('/register', [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('phone').matches(/^[0-9]{10}$/).withMessage('Valid 10-digit phone required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('age').isInt({ min: 1, max: 120 }).withMessage('Valid age required'),
  body('gender').isIn(['Male', 'Female', 'Other']).withMessage('Valid gender required')
], register);

router.post('/login', [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password is required')
], login);

router.post('/seed-admin', seedAdmin);

// Protected
router.get('/profile', protect, getProfile);

// Admin-only: manage admin accounts
router.post('/admin', protect, adminOnly, [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password min 6 chars')
], createAdmin);

router.get('/admins', protect, adminOnly, getAllAdmins);
router.delete('/admins/:id', protect, adminOnly, deleteAdmin);

module.exports = router;
