const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  bookAppointment, getMyAppointments, cancelAppointment,
  getAllAppointments, updateStatus, getStats
} = require('../controllers/appointmentController');
const { protect, adminOnly, patientOnly } = require('../middleware/auth');

router.post('/', protect, patientOnly, [
  body('doctor_id').notEmpty().withMessage('Doctor ID required'),
  body('slot_id').notEmpty().withMessage('Slot ID required')
], bookAppointment);

router.get('/my', protect, patientOnly, getMyAppointments);
router.get('/stats', protect, adminOnly, getStats);
router.get('/all', protect, adminOnly, getAllAppointments);
router.delete('/:id', protect, cancelAppointment);
router.put('/:id/status', protect, adminOnly, updateStatus);

module.exports = router;
