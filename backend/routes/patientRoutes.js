const express = require('express');
const router = express.Router();
const { getAllPatients, deletePatient } = require('../controllers/patientController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', protect, adminOnly, getAllPatients);
router.delete('/:id', protect, adminOnly, deletePatient);

module.exports = router;
