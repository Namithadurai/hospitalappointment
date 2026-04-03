import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import AppointmentSlip from '../components/AppointmentSlip';

export default function BookAppointmentPage() {
  const { doctorId, slotId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [slot, setSlot] = useState(null);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [booked, setBooked] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [docRes, slotsRes] = await Promise.all([
          api.get(`/doctors/${doctorId}`),
          api.get(`/slots/${doctorId}`)
        ]);
        setDoctor(docRes.data.data);
        const s = slotsRes.data.data.find(s => s._id === slotId);
        if (!s) { toast.error('Slot not found'); navigate(-1); return; }
        if (s.isBooked) { toast.error('Slot already booked'); navigate(-1); return; }
        setSlot(s);
      } catch { toast.error('Failed to load booking details'); navigate(-1); }
    };
    fetchData();
  }, [doctorId, slotId]);

  const handleBook = async () => {
    setLoading(true);
    try {
      const res = await api.post('/appointments', { doctor_id: doctorId, slot_id: slotId, notes });
      setBooked(res.data.data);
      toast.success('Appointment booked successfully! 🎉');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally { setLoading(false); }
  };

  if (booked) return <AppointmentSlip appointment={booked} onClose={() => navigate('/dashboard')} />;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-lg animate-slide-up">
        <div className="mb-6">
          <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm font-medium">
            ← Back to availability
          </button>
        </div>

        <div className="card shadow-lg">
          <h1 className="font-display text-2xl font-bold text-gray-800 mb-6">Confirm Appointment</h1>

          {/* Doctor Info */}
          {doctor && (
            <div className="bg-blue-50 rounded-xl p-4 mb-5 flex items-center gap-4">
              <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-lg">
                {doctor.name.charAt(0)}
              </div>
              <div>
                <p className="font-bold text-gray-800">Dr. {doctor.name}</p>
                <p className="text-blue-600 text-sm">{doctor.specialization}</p>
              </div>
            </div>
          )}

          {/* Slot Info */}
          {slot && (
            <div className="grid grid-cols-2 gap-4 mb-5">
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-xs text-gray-400 font-medium mb-1">DATE</p>
                <p className="font-semibold text-gray-800">{slot.date}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-xs text-gray-400 font-medium mb-1">TIME</p>
                <p className="font-semibold text-gray-800">{slot.start_time} – {slot.end_time}</p>
              </div>
            </div>
          )}

          {/* Patient Info */}
          <div className="bg-teal-50 rounded-xl p-4 mb-5">
            <p className="text-xs text-teal-600 font-semibold mb-2">PATIENT DETAILS</p>
            <p className="font-semibold text-gray-800">{user?.name}</p>
            <p className="text-sm text-gray-500">{user?.email}</p>
          </div>

          {/* Notes */}
          <div className="mb-5">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Symptoms / Notes <span className="text-gray-400">(optional)</span></label>
            <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} className="input-field resize-none" placeholder="Describe your symptoms or any notes for the doctor..." />
          </div>

          <div className="flex gap-3">
            <button onClick={handleBook} disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {loading ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Booking...</> : '✅ Confirm Booking'}
            </button>
            <button onClick={() => navigate(-1)} className="btn-secondary px-6">Cancel</button>
          </div>
        </div>
      </div>
    </div>
  );
}
