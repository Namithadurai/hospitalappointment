const Slot = require('../models/Slot');
const { validationResult } = require('express-validator');

// @desc Create Slot (Admin)
exports.createSlot = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

  try {
    const { doctor_id, date, start_time, end_time } = req.body;

    // Check for overlapping slots
    const existingSlots = await Slot.find({ doctor_id, date });
    const newStart = timeToMinutes(start_time);
    const newEnd = timeToMinutes(end_time);

    if (newEnd <= newStart) {
      return res.status(400).json({ success: false, message: 'End time must be after start time' });
    }

    for (const slot of existingSlots) {
      const s = timeToMinutes(slot.start_time);
      const e = timeToMinutes(slot.end_time);
      if (newStart < e && newEnd > s) {
        return res.status(400).json({ success: false, message: `Slot overlaps with existing slot ${slot.start_time} - ${slot.end_time}` });
      }
    }

    const slot = await Slot.create({ doctor_id, date, start_time, end_time });
    res.status(201).json({ success: true, data: slot });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ success: false, message: 'Duplicate slot' });
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc Get Slots for a Doctor
exports.getSlotsByDoctor = async (req, res) => {
  try {
    const query = { doctor_id: req.params.doctor_id };
    if (req.query.date) query.date = req.query.date;
    if (req.query.available === 'true') query.isBooked = false;

    const slots = await Slot.find(query).sort({ date: 1, start_time: 1 });
    res.json({ success: true, count: slots.length, data: slots });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc Get all slots (Admin)
exports.getAllSlots = async (req, res) => {
  try {
    const slots = await Slot.find().populate('doctor_id', 'name specialization').sort({ date: 1, start_time: 1 });
    res.json({ success: true, count: slots.length, data: slots });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc Delete Slot (Admin)
exports.deleteSlot = async (req, res) => {
  try {
    const slot = await Slot.findById(req.params.id);
    if (!slot) return res.status(404).json({ success: false, message: 'Slot not found' });
    if (slot.isBooked) return res.status(400).json({ success: false, message: 'Cannot delete a booked slot' });
    await slot.deleteOne();
    res.json({ success: true, message: 'Slot deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

function timeToMinutes(time) {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}
