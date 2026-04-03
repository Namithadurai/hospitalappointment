const Patient = require('../models/Patient');
const Admin = require('../models/Admin');
const jwt = require('jsonwebtoken');
const { validationResult } = require('express-validator');

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE });
};

// @desc Register Patient (public)
exports.register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

  try {
    const { name, email, phone, password, age, gender } = req.body;
    const adminExists = await Admin.findOne({ email });
    if (adminExists) return res.status(400).json({ success: false, message: 'Email already in use' });
    const exists = await Patient.findOne({ email });
    if (exists) return res.status(400).json({ success: false, message: 'Email already registered' });
    const patient = await Patient.create({ name, email, phone, password, age, gender });
    const token = generateToken(patient._id, patient.role);
    res.status(201).json({ success: true, token, user: { id: patient._id, name: patient.name, email: patient.email, role: 'patient' } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc Login — both Patient and Admin
exports.login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });

  try {
    const { email, password } = req.body;
    let user = await Admin.findOne({ email }).select('+password');
    let role = 'admin';
    if (!user) { user = await Patient.findOne({ email }).select('+password'); role = 'patient'; }
    if (!user) return res.status(401).json({ success: false, message: 'Invalid email or password' });
    const isMatch = await user.matchPassword(password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid email or password' });
    const token = generateToken(user._id, role);
    res.json({ success: true, token, user: { id: user._id, name: user.name, email: user.email, role } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc Get current user profile
exports.getProfile = async (req, res) => {
  res.json({ success: true, user: req.user });
};

// @desc Create new Admin (admin only)
exports.createAdmin = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
  try {
    const { name, email, password } = req.body;
    if (await Admin.findOne({ email })) return res.status(400).json({ success: false, message: 'Admin with this email already exists' });
    if (await Patient.findOne({ email })) return res.status(400).json({ success: false, message: 'Email already used by a patient' });
    const admin = await Admin.create({ name, email, password });
    res.status(201).json({ success: true, message: 'Admin created', data: { id: admin._id, name: admin.name, email: admin.email, role: 'admin' } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc Get all admins
exports.getAllAdmins = async (req, res) => {
  try {
    const admins = await Admin.find().sort({ createdAt: -1 });
    res.json({ success: true, data: admins });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc Delete admin (cannot delete self)
exports.deleteAdmin = async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) return res.status(400).json({ success: false, message: 'Cannot delete your own account' });
    const admin = await Admin.findByIdAndDelete(req.params.id);
    if (!admin) return res.status(404).json({ success: false, message: 'Admin not found' });
    res.json({ success: true, message: 'Admin deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc Seed first admin (only if zero admins exist)
exports.seedAdmin = async (req, res) => {
  try {
    const count = await Admin.countDocuments();
    if (count > 0) return res.json({ success: false, message: 'Admin already exists. Login and use Admin Dashboard to create more.' });
    await Admin.create({ name: 'Super Admin', email: 'admin@hospital.com', password: 'Admin@123' });
    res.json({ success: true, message: 'Default admin created → admin@hospital.com / Admin@123' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
