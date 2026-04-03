const express = require('express');
const router = express.Router();
const {
  getMyNotifications, markRead, markAllRead, deleteNotification, sendNotification
} = require('../controllers/notificationController');
const { protect, adminOnly, patientOnly } = require('../middleware/auth');

// Patient routes
router.get('/my', protect, patientOnly, getMyNotifications);
router.put('/:id/read', protect, patientOnly, markRead);
router.put('/read-all', protect, patientOnly, markAllRead);
router.delete('/:id', protect, patientOnly, deleteNotification);

// Admin: send manual notification
router.post('/send', protect, adminOnly, sendNotification);

module.exports = router;
