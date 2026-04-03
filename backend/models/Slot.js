const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema({
  doctor_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: [true, 'Doctor ID is required']
  },
  date: {
    type: String,
    required: [true, 'Date is required']
  },
  start_time: {
    type: String,
    required: [true, 'Start time is required']
  },
  end_time: {
    type: String,
    required: [true, 'End time is required']
  },
  isBooked: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

// Prevent duplicate overlapping slots
slotSchema.index({ doctor_id: 1, date: 1, start_time: 1 }, { unique: true });

module.exports = mongoose.model('Slot', slotSchema);
