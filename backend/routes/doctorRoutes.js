const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  createDoctor, getDoctors, getDoctor, updateDoctor, deleteDoctor, toggleAvailability
} = require('../controllers/doctorController');
const { protect, adminOnly } = require('../middleware/auth');

const doctorValidation = [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email required'),
  body('phone').matches(/^[0-9]{10}$/).withMessage('Valid 10-digit phone required'),
  body('specialization').notEmpty().withMessage('Specialization is required'),
  body('experience').isInt({ min: 0 }).withMessage('Valid experience required'),
  body('availableDays').isArray({ min: 1 }).withMessage('At least one available day required')
];

router.route('/')
  .post(protect, adminOnly, doctorValidation, createDoctor)
  .get(getDoctors);

router.route('/:id')
  .get(getDoctor)
  .put(protect, adminOnly, updateDoctor)
  .delete(protect, adminOnly, deleteDoctor);

// Toggle doctor availability
router.put('/:id/availability', protect, adminOnly, toggleAvailability);

module.exports = router;
