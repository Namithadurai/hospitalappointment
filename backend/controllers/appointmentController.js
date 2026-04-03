const Appointment = require('../models/Appointment');
const Slot = require('../models/Slot');
const { validationResult } = require('express-validator');

// @desc Book Appointment
exports.bookAppointment = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

  try {
    const { doctor_id, slot_id, notes } = req.body;

    const slot = await Slot.findById(slot_id);
    if (!slot) return res.status(404).json({ success: false, message: 'Slot not found' });
    if (slot.isBooked) return res.status(400).json({ success: false, message: 'Slot already booked' });

    // Check patient doesn't have another appointment at same time
    const conflict = await Appointment.findOne({
      patient_id: req.user._id,
      appointment_date: slot.date,
      status: { $in: ['Booked', 'Confirmed'] }
    });
    if (conflict) return res.status(400).json({ success: false, message: 'You already have an appointment on this date' });

    const appointment = await Appointment.create({
      patient_id: req.user._id,
      doctor_id,
      slot_id,
      appointment_date: slot.date,
      start_time: slot.start_time,
      end_time: slot.end_time,
      notes
    });

    slot.isBooked = true;
    await slot.save();

    const populated = await Appointment.findById(appointment._id)
      .populate('doctor_id', 'name specialization phone')
      .populate('patient_id', 'name email phone')
      .populate('slot_id', 'date start_time end_time');

    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc Get patient appointments
exports.getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ patient_id: req.user._id })
      .populate('doctor_id', 'name specialization phone email')
      .populate('slot_id', 'date start_time end_time')
      .sort({ appointment_date: -1, createdAt: -1 });
    res.json({ success: true, count: appointments.length, data: appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc Cancel Appointment
exports.cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

    const isOwner = appointment.patient_id.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) return res.status(403).json({ success: false, message: 'Not authorized' });

    if (['Completed', 'Cancelled'].includes(appointment.status)) {
      return res.status(400).json({ success: false, message: `Cannot cancel a ${appointment.status} appointment` });
    }

    appointment.status = 'Cancelled';
    await appointment.save();

    await Slot.findByIdAndUpdate(appointment.slot_id, { isBooked: false });

    res.json({ success: true, message: 'Appointment cancelled', data: appointment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc Admin - Get all appointments
exports.getAllAppointments = async (req, res) => {
  try {
    const query = {};
    if (req.query.status) query.status = req.query.status;
    if (req.query.date) query.appointment_date = req.query.date;

    const appointments = await Appointment.find(query)
      .populate('doctor_id', 'name specialization')
      .populate('patient_id', 'name email phone')
      .populate('slot_id', 'start_time end_time')
      .sort({ createdAt: -1 });

    res.json({ success: true, count: appointments.length, data: appointments });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc Update appointment status (Admin)
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('doctor_id', 'name').populate('patient_id', 'name');
    if (!appointment) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: appointment });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc Admin stats
exports.getStats = async (req, res) => {
  try {
    const Doctor = require('../models/Doctor');
    const Patient = require('../models/Patient');
    const today = new Date().toISOString().split('T')[0];

    const [totalDoctors, totalPatients, totalAppointments, todayAppointments, booked, confirmed, completed, cancelled] = await Promise.all([
      Doctor.countDocuments({ isActive: true }),
      Patient.countDocuments(),
      Appointment.countDocuments(),
      Appointment.countDocuments({ appointment_date: today }),
      Appointment.countDocuments({ status: 'Booked' }),
      Appointment.countDocuments({ status: 'Confirmed' }),
      Appointment.countDocuments({ status: 'Completed' }),
      Appointment.countDocuments({ status: 'Cancelled' }),
    ]);

    res.json({ success: true, data: { totalDoctors, totalPatients, totalAppointments, todayAppointments, booked, confirmed, completed, cancelled } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
