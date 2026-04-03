import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { toast } from 'react-toastify';

const SPECIALIZATIONS = [
  'All','Cardiologist','Dentist','Neurologist','Dermatologist','Orthopedic',
  'Pediatrician','General Physician','Ophthalmologist','ENT Specialist','Psychiatrist'
];

const SPEC_ICONS = {
  Cardiologist:'❤️', Dentist:'🦷', Neurologist:'🧠', Dermatologist:'🩺',
  Orthopedic:'🦴', Pediatrician:'👶', 'General Physician':'👨‍⚕️',
  Ophthalmologist:'👁️', 'ENT Specialist':'👂', Psychiatrist:'🧘',
};

export default function DoctorListingPage() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState('All');
  const [search, setSearch] = useState('');
  const [showUnavailable, setShowUnavailable] = useState(true);

  useEffect(() => {
    const fetchDoctors = async () => {
      setLoading(true);
      try {
        const params = selected !== 'All' ? { specialization: selected } : {};
        const res = await api.get('/doctors', { params });
        setDoctors(res.data.data);
      } catch { toast.error('Failed to load doctors'); }
      finally { setLoading(false); }
    };
    fetchDoctors();
  }, [selected]);

  const filtered = doctors.filter(d => {
    const matchesSearch = d.name.toLowerCase().includes(search.toLowerCase()) ||
      d.specialization.toLowerCase().includes(search.toLowerCase());
    const matchesAvail = showUnavailable ? true : d.isAvailable !== false;
    return matchesSearch && matchesAvail;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold text-gray-900">Find a Doctor</h1>
          <p className="text-gray-500 mt-1">Browse our specialists and book your appointment</p>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input type="text" placeholder="Search by name or specialization..." value={search}
            onChange={e => setSearch(e.target.value)} className="input-field pl-12" />
        </div>

        {/* Filter row */}
        <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
          <div className="flex flex-wrap gap-2">
            {SPECIALIZATIONS.map(s => (
              <button key={s} onClick={() => setSelected(s)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all
                  ${selected === s ? 'bg-blue-600 text-white shadow-sm' : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-300'}`}>
                {SPEC_ICONS[s] || '🔍'} {s}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
            <input type="checkbox" checked={showUnavailable} onChange={e => setShowUnavailable(e.target.checked)}
              className="w-4 h-4 rounded accent-blue-600" />
            Show unavailable doctors
          </label>
        </div>

        {loading ? (
          <div className="text-center py-16"><div className="animate-spin rounded-full h-10 w-10 border-t-2 border-blue-600 mx-auto"></div></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-5xl mb-3">🔍</div>
            <p className="text-lg font-medium">No doctors found</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map(doc => (
              <div key={doc._id} className={`card transition-all group animate-fade-in relative ${doc.isAvailable === false ? 'opacity-75' : 'hover:shadow-md'}`}>
                {/* Unavailability badge */}
                {doc.isAvailable === false && (
                  <div className="absolute top-3 right-3 bg-red-100 text-red-700 text-xs font-semibold px-2.5 py-1 rounded-full border border-red-200 flex items-center gap-1">
                    ⚠️ Unavailable
                  </div>
                )}

                <div className="flex items-start gap-4 mb-4">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-white font-bold text-xl flex-shrink-0 ${doc.isAvailable === false ? 'bg-gray-400' : 'bg-gradient-to-br from-blue-500 to-teal-500'}`}>
                    {doc.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0 pr-16">
                    <h3 className="font-bold text-gray-900 truncate">Dr. {doc.name}</h3>
                    <p className="text-blue-600 text-sm font-medium">{doc.specialization}</p>
                    <p className="text-gray-400 text-xs">{doc.experience} years experience</p>
                  </div>
                </div>

                {/* Unavailability reason */}
                {doc.isAvailable === false && doc.unavailableReason && (
                  <div className="bg-red-50 border border-red-100 rounded-lg px-3 py-2 mb-3 text-xs text-red-700">
                    <span className="font-semibold">Reason: </span>{doc.unavailableReason}
                    {doc.unavailableUntil && <span> · Until {doc.unavailableUntil}</span>}
                  </div>
                )}

                <div className="space-y-1.5 text-sm text-gray-500 mb-5">
                  <div className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-gray-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                    {doc.phone}
                  </div>
                  <div className="flex items-start gap-2">
                    <svg className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>{doc.availableDays.join(', ')}</span>
                  </div>
                  {doc.bio && <p className="text-xs text-gray-400 italic line-clamp-2">{doc.bio}</p>}
                </div>

                <Link
                  to={`/doctors/${doc._id}/availability`}
                  className={`w-full text-center block text-sm rounded-xl py-2.5 font-semibold transition-all
                    ${doc.isAvailable === false
                      ? 'bg-gray-100 text-gray-400 cursor-pointer hover:bg-gray-200'
                      : 'btn-primary'}`}>
                  {doc.isAvailable === false ? 'View Details (Unavailable)' : 'View Availability & Book'}
                </Link>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
