import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function DoctorAvailabilityPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isPatient } = useAuth();
  const [doctor, setDoctor] = useState(null);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState('');
  const [dates, setDates] = useState([]);

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const res = await api.get(`/doctors/${id}`);
        setDoctor(res.data.data);
      } catch { toast.error('Doctor not found'); navigate('/doctors'); }
    };
    fetchDoctor();
    // Generate next 14 days
    const arr = [];
    for (let i = 0; i < 14; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);
      arr.push(d.toISOString().split('T')[0]);
    }
    setDates(arr);
    setSelectedDate(arr[0]);
  }, [id]);

  useEffect(() => {
    if (!selectedDate) return;
    const fetchSlots = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/slots/${id}`, { params: { date: selectedDate } });
        setSlots(res.data.data);
      } catch { toast.error('Failed to load slots'); }
      finally { setLoading(false); }
    };
    fetchSlots();
  }, [id, selectedDate]);

  const dayName = (dateStr) => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[new Date(dateStr + 'T00:00:00').getDay()];
  };

  const dateNum = (dateStr) => dateStr.split('-')[2];

  const isAvailableDay = (dateStr) => {
    if (!doctor) return true;
    const fullDay = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'][new Date(dateStr + 'T00:00:00').getDay()];
    return doctor.availableDays.includes(fullDay);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Doctor Card */}
        {doctor && (
          <div className="card mb-6">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-teal-500 rounded-2xl flex items-center justify-center text-white font-bold text-2xl flex-shrink-0">
                {doctor.name.charAt(0)}
              </div>
              <div>
                <h1 className="font-display text-2xl font-bold text-gray-900">Dr. {doctor.name}</h1>
                <p className="text-blue-600 font-medium">{doctor.specialization}</p>
                <p className="text-gray-500 text-sm mt-1">📞 {doctor.phone} · {doctor.experience} years exp</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {doctor.availableDays.map(d => (
                    <span key={d} className="text-xs bg-teal-50 text-teal-700 px-2 py-0.5 rounded-full font-medium">{d}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Date Selector */}
        <div className="card mb-6">
          <h2 className="font-semibold text-gray-700 mb-4">Select Date</h2>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {dates.map(date => (
              <button key={date} onClick={() => setSelectedDate(date)} disabled={!isAvailableDay(date)}
                className={`flex-shrink-0 w-14 h-16 rounded-xl flex flex-col items-center justify-center transition-all text-sm font-medium
                  ${!isAvailableDay(date) ? 'bg-gray-100 text-gray-300 cursor-not-allowed' :
                  selectedDate === date ? 'bg-blue-600 text-white shadow-md' : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-300'}`}>
                <span className="text-xs">{dayName(date)}</span>
                <span className="text-lg font-bold leading-tight">{dateNum(date)}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Slots */}
        <div className="card">
          <h2 className="font-semibold text-gray-700 mb-4">Available Slots for {selectedDate}</h2>
          {loading ? (
            <div className="text-center py-8"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-600 mx-auto"></div></div>
          ) : slots.length === 0 ? (
            <div className="text-center py-10 text-gray-400">
              <div className="text-4xl mb-2">🕐</div>
              <p>No slots available for this date</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {slots.map(slot => (
                <div key={slot._id}
                  className={`p-3 rounded-xl border text-center transition-all ${slot.isBooked ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed' : 'bg-teal-50 border-teal-200 text-teal-700 cursor-pointer hover:bg-teal-600 hover:text-white hover:border-teal-600'}`}>
                  <div className="font-semibold text-sm">{slot.start_time}</div>
                  <div className="text-xs opacity-75">to {slot.end_time}</div>
                  {slot.isBooked ? (
                    <div className="text-xs mt-1 font-medium text-red-400">Booked</div>
                  ) : isPatient ? (
                    <button onClick={() => navigate(`/book/${id}/${slot._id}`)} className="text-xs mt-1 font-semibold underline">Book →</button>
                  ) : null}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
