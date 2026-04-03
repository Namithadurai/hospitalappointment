const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { createSlot, getSlotsByDoctor, getAllSlots, deleteSlot } = require('../controllers/slotController');
const { protect, adminOnly } = require('../middleware/auth');

router.post('/', protect, adminOnly, [
  body('doctor_id').notEmpty().withMessage('Doctor ID is required'),
  body('date').notEmpty().withMessage('Date is required'),
  body('start_time').notEmpty().withMessage('Start time is required'),
  body('end_time').notEmpty().withMessage('End time is required')
], createSlot);

router.get('/all', protect, adminOnly, getAllSlots);
router.get('/:doctor_id', getSlotsByDoctor);
router.delete('/:id', protect, adminOnly, deleteSlot);

module.exports = router;
