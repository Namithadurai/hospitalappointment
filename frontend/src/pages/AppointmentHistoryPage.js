import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import AppointmentSlip from '../components/AppointmentSlip';

export default function AppointmentHistoryPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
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

  const statuses = ['All', 'Booked', 'Confirmed', 'Completed', 'Cancelled'];
  const filtered = filter === 'All' ? appointments : appointments.filter(a => a.status === filter);

  return (
    <div className="min-h-screen bg-gray-50">
      {selectedSlip && <AppointmentSlip appointment={selectedSlip} onClose={() => setSelectedSlip(null)} />}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-gray-900">Appointment History</h1>
          <p className="text-gray-500 mt-1">All your past and current appointments</p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 flex-wrap mb-6">
          {statuses.map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all
                ${filter === s ? 'bg-blue-600 text-white shadow-sm' : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-300'}`}>
              {s}
              {s !== 'All' && (
                <span className="ml-1.5 opacity-70 text-xs">({appointments.filter(a => a.status === s).length})</span>
              )}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-center py-16"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-blue-600 mx-auto"></div></div>
        ) : filtered.length === 0 ? (
          <div className="card text-center py-16 text-gray-400">
            <div className="text-5xl mb-3">📋</div>
            <p className="text-lg font-medium">No appointments found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map(appt => (
              <div key={appt._id} className={`card transition-shadow animate-fade-in ${appt.isPostponed && ['Booked','Confirmed'].includes(appt.status) ? 'border-amber-200 bg-amber-50/30' : 'hover:shadow-md'}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-teal-500 rounded-xl flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                      {appt.doctor_id?.name?.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <h3 className="font-bold text-gray-800">Dr. {appt.doctor_id?.name}</h3>
                        <StatusBadge status={appt.status} />
                        {appt.isPostponed && (
                          <span className="text-xs bg-amber-100 text-amber-700 border border-amber-200 px-2 py-0.5 rounded-full font-semibold">⚠️ Rescheduled</span>
                        )}
                      </div>
                      <p className="text-blue-600 text-sm font-medium">{appt.doctor_id?.specialization}</p>
                      <div className="flex items-center gap-4 mt-1.5 text-sm text-gray-500 flex-wrap">
                        <span>📅 {appt.appointment_date}</span>
                        <span>⏰ {appt.start_time} – {appt.end_time}</span>
                        <span className="text-xs text-gray-400 font-mono">#{appt._id?.slice(-8).toUpperCase()}</span>
                      </div>

                      {/* Postponed info */}
                      {appt.isPostponed && appt.postponedFrom?.appointment_date && (
                        <div className="mt-2 text-xs bg-amber-100 border border-amber-200 rounded-lg px-3 py-2 space-y-0.5">
                          <p className="font-semibold text-amber-800">📌 Rescheduled by Admin</p>
                          <p className="text-amber-700">
                            <span className="font-medium">Original slot:</span> {appt.postponedFrom.appointment_date} at {appt.postponedFrom.start_time} – {appt.postponedFrom.end_time}
                          </p>
                          {appt.postponeReason && (
                            <p className="text-amber-600 italic">Reason: "{appt.postponeReason}"</p>
                          )}
                        </div>
                      )}

                      {appt.notes && <p className="text-sm text-gray-400 mt-1 italic">Notes: "{appt.notes}"</p>}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5 items-end flex-shrink-0">
                    <button onClick={() => setSelectedSlip(appt)} className="text-sm text-blue-600 hover:underline font-medium">🖨 Slip</button>
                    {['Booked', 'Confirmed'].includes(appt.status) && (
                      <button onClick={() => handleCancel(appt._id)} className="text-sm text-red-500 hover:underline">Cancel</button>
                    )}
                  </div>
                </div>

                {/* Status Timeline */}
                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center gap-2 text-xs">
                  {['Booked', 'Confirmed', 'Completed'].map((step, i) => {
                    const steps = ['Booked', 'Confirmed', 'Completed'];
                    const currentIdx = steps.indexOf(appt.status);
                    const isCancelled = appt.status === 'Cancelled';
                    const isActive = i <= currentIdx && !isCancelled;
                    return (
                      <React.Fragment key={step}>
                        <div className={`flex items-center gap-1 ${isActive ? 'text-blue-600' : isCancelled && step === 'Booked' ? 'text-red-400' : 'text-gray-300'}`}>
                          <div className={`w-2 h-2 rounded-full flex-shrink-0 ${isActive ? 'bg-blue-600' : isCancelled && step === 'Booked' ? 'bg-red-400' : 'bg-gray-200'}`} />
                          <span className="font-medium whitespace-nowrap">{step}</span>
                        </div>
                        {i < 2 && <div className={`h-px flex-1 ${isActive && i < currentIdx ? 'bg-blue-300' : 'bg-gray-200'}`} />}
                      </React.Fragment>
                    );
                  })}
                  {appt.status === 'Cancelled' && (
                    <span className="text-red-400 font-medium ml-2">→ Cancelled</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
