import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import AppointmentSlip from '../components/AppointmentSlip';

export default function PatientDashboard() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlip, setSelectedSlip] = useState(null);

  const fetchAppointments = async () => {
    try {
      const res = await api.get('/appointments/my');
      setAppointments(res.data.data);
    } catch { toast.error('Failed to load appointments'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchAppointments(); }, []);

  const handleCancel = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try {
      await api.delete(`/appointments/${id}`);
      toast.success('Appointment cancelled');
      fetchAppointments();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const upcoming = appointments.filter(a => ['Booked', 'Confirmed'].includes(a.status));
  const postponed = upcoming.filter(a => a.isPostponed);

  const stats = [
    { label: 'Total Appointments', value: appointments.length, icon: '📅', bg: 'bg-blue-50', text: 'text-blue-700' },
    { label: 'Upcoming', value: upcoming.length, icon: '⏰', bg: 'bg-teal-50', text: 'text-teal-700' },
    { label: 'Completed', value: appointments.filter(a => a.status === 'Completed').length, icon: '✅', bg: 'bg-green-50', text: 'text-green-700' },
    { label: 'Cancelled', value: appointments.filter(a => a.status === 'Cancelled').length, icon: '❌', bg: 'bg-red-50', text: 'text-red-700' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {selectedSlip && <AppointmentSlip appointment={selectedSlip} onClose={() => setSelectedSlip(null)} />}
      <div className="max-w-6xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-gray-900">
            Welcome back, <span className="text-blue-600">{user?.name}</span> 👋
          </h1>
          <p className="text-gray-500 mt-1">Manage your health appointments</p>
        </div>

        {/* Postponed Alert Banner */}
        {postponed.length > 0 && (
          <div className="mb-6 bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3 animate-fade-in">
            <span className="text-2xl">⚠️</span>
            <div className="flex-1">
              <p className="font-semibold text-amber-800">
                {postponed.length} appointment{postponed.length > 1 ? 's have' : ' has'} been rescheduled
              </p>
              <p className="text-sm text-amber-700 mt-0.5">
                Your appointment{postponed.length > 1 ? 's have' : ' has'} been moved to a new time due to doctor unavailability.
                Please check the details below.
              </p>
              <div className="mt-2 space-y-1">
                {postponed.map(a => (
                  <div key={a._id} className="text-sm text-amber-800 bg-amber-100 rounded-lg px-3 py-1.5">
                    <span className="font-medium">Dr. {a.doctor_id?.name}</span>
                    {a.postponedFrom?.appointment_date && (
                      <span className="text-amber-600"> — was {a.postponedFrom.appointment_date} {a.postponedFrom.start_time},</span>
                    )}
                    <span className="font-semibold"> now {a.appointment_date} at {a.start_time}</span>
                    {a.postponeReason && <span className="text-amber-600 italic"> · "{a.postponeReason}"</span>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((s) => (
            <div key={s.label} className={`card ${s.bg} border-0`}>
              <div className="text-2xl mb-1">{s.icon}</div>
              <div className={`text-2xl font-bold ${s.text}`}>{s.value}</div>
              <div className="text-sm text-gray-500 mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-4 mb-8">
          <Link to="/doctors" className="card hover:shadow-md transition-shadow group border-blue-100 bg-gradient-to-br from-blue-50 to-white">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Find Doctors</h3>
                <p className="text-sm text-gray-500">Browse specialists & book slots</p>
              </div>
            </div>
          </Link>
          <Link to="/history" className="card hover:shadow-md transition-shadow group border-teal-100 bg-gradient-to-br from-teal-50 to-white">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-teal-600 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <div>
                <h3 className="font-semibold text-gray-800">Appointment History</h3>
                <p className="text-sm text-gray-500">View all past appointments</p>
              </div>
            </div>
          </Link>
        </div>

        {/* Upcoming Appointments */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-800">Upcoming Appointments</h2>
            {upcoming.length > 0 && (
              <span className="text-xs bg-blue-100 text-blue-700 px-2.5 py-1 rounded-full font-semibold">{upcoming.length} upcoming</span>
            )}
          </div>

          {loading ? (
            <div className="text-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-600 mx-auto"></div></div>
          ) : upcoming.length === 0 ? (
            <div className="text-center py-10 text-gray-400">
              <div className="text-4xl mb-2">🗓️</div>
              <p className="font-medium">No upcoming appointments</p>
              <Link to="/doctors" className="text-blue-600 text-sm font-semibold hover:underline mt-1.5 block">
                Book your first appointment →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {upcoming.map(appt => (
                <div key={appt._id} className={`p-4 rounded-xl border transition-all ${appt.isPostponed ? 'bg-amber-50 border-amber-200' : 'bg-gray-50 border-gray-100'}`}>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0 ${appt.isPostponed ? 'bg-amber-200 text-amber-800' : 'bg-blue-100 text-blue-700'}`}>
                        {appt.doctor_id?.name?.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-gray-800">Dr. {appt.doctor_id?.name}</p>
                          <StatusBadge status={appt.status} />
                          {appt.isPostponed && (
                            <span className="text-xs bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full font-semibold">⚠️ Rescheduled</span>
                          )}
                        </div>
                        <p className="text-sm text-blue-600">{appt.doctor_id?.specialization}</p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          📅 {appt.appointment_date} &nbsp;·&nbsp; ⏰ {appt.start_time} – {appt.end_time}
                        </p>
                        {appt.isPostponed && appt.postponedFrom?.appointment_date && (
                          <p className="text-xs text-amber-700 mt-1 bg-amber-100 rounded-lg px-2 py-1">
                            <span className="font-medium">Originally:</span> {appt.postponedFrom.appointment_date} at {appt.postponedFrom.start_time}
                            {appt.postponeReason && <span className="italic"> — "{appt.postponeReason}"</span>}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5 items-end flex-shrink-0">
                      <button onClick={() => setSelectedSlip(appt)} className="text-xs text-blue-600 hover:underline font-medium whitespace-nowrap">🖨 Print</button>
                      <button onClick={() => handleCancel(appt._id)} className="text-xs text-red-500 hover:underline font-medium">Cancel</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
