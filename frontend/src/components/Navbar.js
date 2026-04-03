import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const { user, logout, isAdmin, isPatient } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };
  const isActive = (path) => location.pathname === path;

  const patientLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: '🏠' },
    { to: '/doctors', label: 'Find Doctors', icon: '🔍' },
    { to: '/history', label: 'My Appointments', icon: '📋' },
  ];

  const adminLinks = [
    { to: '/admin', label: 'Dashboard', icon: '📊' },
    { to: '/doctors', label: 'Doctors', icon: '👨‍⚕️' },
  ];

  const links = isAdmin ? adminLinks : patientLinks;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </div>
            <span className="font-display font-bold text-gray-900 text-lg">MediBook</span>
            {isAdmin && (
              <span className="ml-1 text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-semibold">Admin</span>
            )}
            {isPatient && (
              <span className="ml-1 text-xs bg-teal-100 text-teal-700 px-2 py-0.5 rounded-full font-semibold">Patient</span>
            )}
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1">
            {links.map(link => (
              <Link key={link.to} to={link.to}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5
                  ${isActive(link.to) ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'}`}>
                <span>{link.icon}</span>{link.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {/* Notification Bell — patients only */}
            {isPatient && <NotificationBell />}

            <div className="hidden md:flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${isAdmin ? 'bg-red-100' : 'bg-teal-100'}`}>
                <span className={`font-bold text-sm ${isAdmin ? 'text-red-700' : 'text-teal-700'}`}>
                  {user?.name?.charAt(0)?.toUpperCase()}
                </span>
              </div>
              <div className="hidden lg:block">
                <p className="text-sm font-medium text-gray-700 leading-none">{user?.name}</p>
                <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
              </div>
            </div>
            <button onClick={handleLogout} className="btn-secondary text-sm py-2 px-3 hidden md:block">Logout</button>

            {/* Mobile hamburger */}
            <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 rounded-lg hover:bg-gray-100">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {menuOpen
                  ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 px-4 py-3 space-y-1">
          <div className="flex items-center gap-3 px-4 py-2 mb-2">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center ${isAdmin ? 'bg-red-100' : 'bg-teal-100'}`}>
              <span className={`font-bold ${isAdmin ? 'text-red-700' : 'text-teal-700'}`}>{user?.name?.charAt(0)}</span>
            </div>
            <div>
              <p className="font-semibold text-sm text-gray-800">{user?.name}</p>
              <p className="text-xs text-gray-400 capitalize">{user?.role}</p>
            </div>
          </div>
          {links.map(link => (
            <Link key={link.to} to={link.to} onClick={() => setMenuOpen(false)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium
                ${isActive(link.to) ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-50'}`}>
              <span>{link.icon}</span>{link.label}
            </Link>
          ))}
          <button onClick={handleLogout} className="w-full flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg">
            🚪 Logout
          </button>
        </div>
      )}
    </nav>
  );
}
