const Notification = require('../models/Notification');

// @desc Get all notifications for the logged-in patient
exports.getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ patient_id: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    const unreadCount = await Notification.countDocuments({ patient_id: req.user._id, isRead: false });
    res.json({ success: true, data: notifications, unreadCount });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc Mark a single notification as read
exports.markRead = async (req, res) => {
  try {
    const notif = await Notification.findOneAndUpdate(
      { _id: req.params.id, patient_id: req.user._id },
      { isRead: true },
      { new: true }
    );
    if (!notif) return res.status(404).json({ success: false, message: 'Notification not found' });
    res.json({ success: true, data: notif });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc Mark all as read
exports.markAllRead = async (req, res) => {
  try {
    await Notification.updateMany({ patient_id: req.user._id, isRead: false }, { isRead: true });
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc Delete a notification
exports.deleteNotification = async (req, res) => {
  try {
    await Notification.findOneAndDelete({ _id: req.params.id, patient_id: req.user._id });
    res.json({ success: true, message: 'Notification deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc Admin: send manual notification to a patient
exports.sendNotification = async (req, res) => {
  try {
    const { patient_id, title, message, type, appointment_id } = req.body;
    const notif = await Notification.create({ patient_id, title, message, type: type || 'info', appointment_id: appointment_id || null });
    res.status(201).json({ success: true, data: notif });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
