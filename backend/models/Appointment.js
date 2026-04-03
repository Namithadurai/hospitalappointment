const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  patient_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Patient',
    required: true
  },
  doctor_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Doctor',
    required: true
  },
  slot_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Slot',
    required: true
  },
  appointment_date: {
    type: String,
    required: true
  },
  start_time: { type: String },
  end_time: { type: String },
  status: {
    type: String,
    enum: ['Booked', 'Confirmed', 'Completed', 'Cancelled'],
    default: 'Booked'
  },
  notes: { type: String, default: '' },
  postponedFrom: {
    slot_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Slot', default: null },
    appointment_date: { type: String, default: '' },
    start_time: { type: String, default: '' },
    end_time: { type: String, default: '' }
  },
  isPostponed: { type: Boolean, default: false },
  postponeReason: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Appointment', appointmentSchema);
