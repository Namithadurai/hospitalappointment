const Doctor = require('../models/Doctor');
const Slot = require('../models/Slot');
const Appointment = require('../models/Appointment');
const Notification = require('../models/Notification');
const { validationResult } = require('express-validator');

// @desc Create Doctor (Admin)
exports.createDoctor = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
  try {
    const doctor = await Doctor.create(req.body);
    res.status(201).json({ success: true, data: doctor });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ success: false, message: 'Doctor with this email already exists' });
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc Get all Doctors (with optional specialization + availability filter)
exports.getDoctors = async (req, res) => {
  try {
    const query = { isActive: true };
    if (req.query.specialization) query.specialization = req.query.specialization;
    const doctors = await Doctor.find(query).sort({ createdAt: -1 });
    res.json({ success: true, count: doctors.length, data: doctors });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc Get single Doctor
exports.getDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    res.json({ success: true, data: doctor });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc Update Doctor (Admin)
exports.updateDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    res.json({ success: true, data: doctor });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc Delete Doctor (Admin)
exports.deleteDoctor = async (req, res) => {
  try {
    const doctor = await Doctor.findByIdAndDelete(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });
    res.json({ success: true, message: 'Doctor removed' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc Toggle doctor availability — and auto-postpone or cancel affected appointments
exports.toggleAvailability = async (req, res) => {
  try {
    const { isAvailable, unavailableReason, unavailableUntil } = req.body;
    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

    doctor.isAvailable = isAvailable;
    doctor.unavailableReason = unavailableReason || '';
    doctor.unavailableUntil = unavailableUntil || '';
    await doctor.save();

    let postponed = 0, cancelled = 0;

    // If marking unavailable, handle all active appointments
    if (!isAvailable) {
      const today = new Date().toISOString().split('T')[0];
      const activeAppts = await Appointment.find({
        doctor_id: doctor._id,
        status: { $in: ['Booked', 'Confirmed'] },
        appointment_date: { $gte: today }
      }).populate('patient_id', 'name email');

      for (const appt of activeAppts) {
        // Find the next available slot for this doctor (future, unbooked)
        const nextSlot = await Slot.findOne({
          doctor_id: doctor._id,
          date: { $gt: appt.appointment_date },
          isBooked: false
        }).sort({ date: 1, start_time: 1 });

        if (nextSlot) {
          // Save original slot info for history
          const oldSlotId = appt.slot_id;
          const oldDate = appt.appointment_date;
          const oldStart = appt.start_time;
          const oldEnd = appt.end_time;

          // Update appointment to new slot
          appt.postponedFrom = { slot_id: oldSlotId, appointment_date: oldDate, start_time: oldStart, end_time: oldEnd };
          appt.isPostponed = true;
          appt.postponeReason = unavailableReason || 'Doctor unavailable';
          appt.slot_id = nextSlot._id;
          appt.appointment_date = nextSlot.date;
          appt.start_time = nextSlot.start_time;
          appt.end_time = nextSlot.end_time;
          appt.status = 'Booked';
          await appt.save();

          // Free old slot, book new slot
          await Slot.findByIdAndUpdate(oldSlotId, { isBooked: false });
          await Slot.findByIdAndUpdate(nextSlot._id, { isBooked: true });

          // Notify patient
          await Notification.create({
            patient_id: appt.patient_id._id,
            title: '⚠️ Appointment Postponed',
            message: `Your appointment with Dr. ${doctor.name} originally on ${oldDate} at ${oldStart} has been postponed to ${nextSlot.date} at ${nextSlot.start_time}. Reason: ${unavailableReason || 'Doctor is temporarily unavailable'}.`,
            type: 'warning',
            appointment_id: appt._id
          });
          postponed++;
        } else {
          // No next slot available — cancel and notify
          const oldDate = appt.appointment_date;
          const oldStart = appt.start_time;
          await Slot.findByIdAndUpdate(appt.slot_id, { isBooked: false });
          appt.status = 'Cancelled';
          appt.postponeReason = unavailableReason || 'Doctor unavailable — no future slots found';
          await appt.save();

          await Notification.create({
            patient_id: appt.patient_id._id,
            title: '❌ Appointment Cancelled',
            message: `Your appointment with Dr. ${doctor.name} on ${oldDate} at ${oldStart} has been cancelled because the doctor is unavailable and no future slots were found. Reason: ${unavailableReason || 'Doctor is temporarily unavailable'}. Please rebook.`,
            type: 'error',
            appointment_id: appt._id
          });
          cancelled++;
        }
      }
    } else {
      // Doctor is available again — notify patients with postponed appointments
      const postponedAppts = await Appointment.find({
        doctor_id: doctor._id,
        isPostponed: true,
        status: { $in: ['Booked', 'Confirmed'] }
      }).populate('patient_id', 'name');

      for (const appt of postponedAppts) {
        await Notification.create({
          patient_id: appt.patient_id._id,
          title: '✅ Doctor Available Again',
          message: `Dr. ${doctor.name} is now available. Your rescheduled appointment is confirmed for ${appt.appointment_date} at ${appt.start_time}.`,
          type: 'success',
          appointment_id: appt._id
        });
      }
    }

    res.json({
      success: true,
      message: isAvailable ? 'Doctor marked as available' : `Doctor marked unavailable. ${postponed} appointments postponed, ${cancelled} cancelled.`,
      data: doctor,
      postponed,
      cancelled
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
