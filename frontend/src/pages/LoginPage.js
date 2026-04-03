import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/login', form);
      login(res.data);
      toast.success(`Welcome back, ${res.data.user.name}!`);
      navigate(res.data.user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const seedAdmin = async () => {
    try {
      const res = await api.post('/auth/seed-admin');
      toast.info(res.data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-teal-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md animate-slide-up">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 rounded-2xl mb-4 shadow-lg shadow-blue-200">
            <svg className="w-9 h-9 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <h1 className="font-display text-3xl font-bold text-gray-900">MediBook</h1>
          <p className="text-gray-500 mt-1 text-sm">Your health, seamlessly scheduled</p>
        </div>

        {/* Role Info Cards */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="bg-blue-50 border border-blue-100 rounded-xl p-3 text-center">
            <div className="text-2xl mb-1">👨‍⚕️</div>
            <p className="text-xs font-bold text-blue-800">Admin Login</p>
            <p className="text-xs text-blue-600 mt-0.5">Manage doctors, slots & appointments</p>
          </div>
          <div className="bg-teal-50 border border-teal-100 rounded-xl p-3 text-center">
            <div className="text-2xl mb-1">🧑‍💼</div>
            <p className="text-xs font-bold text-teal-800">Patient Login</p>
            <p className="text-xs text-teal-600 mt-0.5">Book & track your appointments</p>
          </div>
        </div>

        <div className="card shadow-xl border-0">
          <h2 className="text-xl font-bold text-gray-800 mb-6">Sign in to your account</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email address</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} className="input-field" placeholder="you@example.com" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
              <input name="password" type="password" value={form.password} onChange={handleChange} className="input-field" placeholder="••••••••" required />
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 mt-2">
              {loading ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Signing in...</> : 'Sign In'}
            </button>
          </form>

          <div className="mt-5 pt-5 border-t border-gray-100 text-center space-y-3">
            <p className="text-sm text-gray-600">
              New patient?{' '}
              <Link to="/register" className="text-blue-600 font-semibold hover:underline">Create patient account</Link>
            </p>
            <button onClick={seedAdmin} className="text-xs text-gray-400 hover:text-gray-600 underline">
              🔧 Create default admin (first-time setup only)
            </button>
          </div>
        </div>

        <div className="mt-4 card bg-amber-50 border-amber-100 text-sm">
          <p className="font-semibold text-amber-800 mb-1.5">💡 How it works</p>
          <ul className="text-amber-700 space-y-1 text-xs">
            <li>• <strong>Admin</strong> creates doctors, slots, and manages appointments</li>
            <li>• <strong>Patients</strong> register, find doctors, and book available slots</li>
            <li>• Default admin: <span className="font-mono">admin@hospital.com / Admin@123</span></li>
          </ul>
        </div>
      </div>
    </div>
  );
}
