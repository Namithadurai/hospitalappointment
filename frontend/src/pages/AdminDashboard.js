import React, { useState, useEffect, useCallback } from 'react';
import { toast } from 'react-toastify';
import api from '../services/api';
import StatusBadge from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';

const TABS = ['Overview', 'Doctors', 'Slots', 'Appointments', 'Patients', 'Admins', 'Notifications'];
const SPECS = ['Cardiologist','Dentist','Neurologist','Dermatologist','Orthopedic','Pediatrician','General Physician','Ophthalmologist','ENT Specialist','Psychiatrist'];
const DAYS = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [tab, setTab] = useState('Overview');
  const [stats, setStats] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(false);

  // Doctor form
  const [showDoctorForm, setShowDoctorForm] = useState(false);
  const [editDoctor, setEditDoctor] = useState(null);
  const [docForm, setDocForm] = useState({ name:'',email:'',phone:'',specialization:'',experience:'',availableDays:[],bio:'' });

  // Slot form
  const [showSlotForm, setShowSlotForm] = useState(false);
  const [slotForm, setSlotForm] = useState({ doctor_id:'',date:'',start_time:'',end_time:'' });

  // Admin form
  const [showAdminForm, setShowAdminForm] = useState(false);
  const [adminForm, setAdminForm] = useState({ name:'',email:'',password:'' });

  // Notification form
  const [showNotifForm, setShowNotifForm] = useState(false);
  const [notifForm, setNotifForm] = useState({ patient_id:'',title:'',message:'',type:'info' });

  // Doctor availability modal
  const [availModal, setAvailModal] = useState(null);
  const [availForm, setAvailForm] = useState({ isAvailable: true, unavailableReason:'', unavailableUntil:'' });

  const fetchStats = useCallback(async () => {
    try { const r = await api.get('/appointments/stats'); setStats(r.data.data); } catch {}
  }, []);
  const fetchDoctors = useCallback(async () => {
    try { const r = await api.get('/doctors'); setDoctors(r.data.data); } catch {}
  }, []);
  const fetchSlots = useCallback(async () => {
    try { const r = await api.get('/slots/all'); setSlots(r.data.data); } catch {}
  }, []);
  const fetchAppointments = useCallback(async () => {
    try { const r = await api.get('/appointments/all'); setAppointments(r.data.data); } catch {}
  }, []);
  const fetchPatients = useCallback(async () => {
    try { const r = await api.get('/patients'); setPatients(r.data.data); } catch {}
  }, []);
  const fetchAdmins = useCallback(async () => {
    try { const r = await api.get('/auth/admins'); setAdmins(r.data.data); } catch {}
  }, []);

  useEffect(() => {
    if (tab === 'Overview') { fetchStats(); fetchAppointments(); }
    if (tab === 'Doctors') fetchDoctors();
    if (tab === 'Slots') { fetchSlots(); fetchDoctors(); }
    if (tab === 'Appointments') fetchAppointments();
    if (tab === 'Patients') fetchPatients();
    if (tab === 'Admins') fetchAdmins();
    if (tab === 'Notifications') fetchPatients();
  }, [tab]);

  // Doctor CRUD
  const openDoctorForm = (doc = null) => {
    if (doc) {
      setEditDoctor(doc);
      setDocForm({ name:doc.name,email:doc.email,phone:doc.phone,specialization:doc.specialization,experience:doc.experience,availableDays:[...doc.availableDays],bio:doc.bio||'' });
    } else {
      setEditDoctor(null);
      setDocForm({ name:'',email:'',phone:'',specialization:'',experience:'',availableDays:[],bio:'' });
    }
    setShowDoctorForm(true);
  };

  const handleDocSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editDoctor) {
        await api.put(`/doctors/${editDoctor._id}`, { ...docForm, experience: Number(docForm.experience) });
        toast.success('Doctor updated!');
      } else {
        await api.post('/doctors', { ...docForm, experience: Number(docForm.experience) });
        toast.success('Doctor added!');
      }
      setShowDoctorForm(false);
      setEditDoctor(null);
      fetchDoctors();
    } catch (err) {
      toast.error(err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Failed');
    } finally { setLoading(false); }
  };

  const handleDeleteDoctor = async (id) => {
    if (!window.confirm('Delete this doctor? This cannot be undone.')) return;
    try { await api.delete(`/doctors/${id}`); toast.success('Doctor deleted'); fetchDoctors(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  // Availability Toggle
  const openAvailModal = (doc) => {
    setAvailModal(doc);
    setAvailForm({
      isAvailable: doc.isAvailable !== false,
      unavailableReason: doc.unavailableReason || '',
      unavailableUntil: doc.unavailableUntil || ''
    });
  };

  const handleAvailToggle = async () => {
    if (!availModal) return;
    setLoading(true);
    try {
      const res = await api.put(`/doctors/${availModal._id}/availability`, availForm);
      toast.success(res.data.message);
      if (res.data.postponed > 0) toast.info(`${res.data.postponed} appointments rescheduled and patients notified.`);
      if (res.data.cancelled > 0) toast.warning(`${res.data.cancelled} appointments cancelled (no future slots).`);
      setAvailModal(null);
      fetchDoctors();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setLoading(false); }
  };

  // Slot CRUD
  const handleSlotSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/slots', slotForm);
      toast.success('Slot created!');
      setShowSlotForm(false);
      setSlotForm({ doctor_id:'',date:'',start_time:'',end_time:'' });
      fetchSlots();
    } catch (err) {
      toast.error(err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Failed');
    } finally { setLoading(false); }
  };

  const handleDeleteSlot = async (id) => {
    if (!window.confirm('Delete this slot?')) return;
    try { await api.delete(`/slots/${id}`); toast.success('Slot deleted'); fetchSlots(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  // Appointment actions
  const handleStatusChange = async (id, status) => {
    try { await api.put(`/appointments/${id}/status`, { status }); toast.success('Status updated'); fetchAppointments(); }
    catch { toast.error('Failed'); }
  };

  const handleCancelAppt = async (id) => {
    if (!window.confirm('Cancel this appointment?')) return;
    try { await api.delete(`/appointments/${id}`); toast.success('Cancelled'); fetchAppointments(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  // Patient delete
  const handleDeletePatient = async (id) => {
    if (!window.confirm('Delete this patient? All their data will be removed.')) return;
    try { await api.delete(`/patients/${id}`); toast.success('Patient deleted'); fetchPatients(); }
    catch { toast.error('Failed'); }
  };

  // Admin CRUD
  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/admin', adminForm);
      toast.success('Admin account created!');
      setShowAdminForm(false);
      setAdminForm({ name:'',email:'',password:'' });
      fetchAdmins();
    } catch (err) {
      toast.error(err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Failed');
    } finally { setLoading(false); }
  };

  const handleDeleteAdmin = async (id) => {
    if (!window.confirm('Delete this admin account?')) return;
    try { await api.delete(`/auth/admins/${id}`); toast.success('Admin deleted'); fetchAdmins(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  // Send notification
  const handleSendNotif = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/notifications/send', notifForm);
      toast.success('Notification sent!');
      setShowNotifForm(false);
      setNotifForm({ patient_id:'',title:'',message:'',type:'info' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setLoading(false); }
  };

  const toggleDay = (day) => setDocForm(prev => ({
    ...prev,
    availableDays: prev.availableDays.includes(day)
      ? prev.availableDays.filter(d => d !== day)
      : [...prev.availableDays, day]
  }));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Availability Modal */}
      {availModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 animate-slide-up">
            <h3 className="font-bold text-lg text-gray-800 mb-1">Manage Availability</h3>
            <p className="text-sm text-gray-500 mb-4">Dr. {availModal.name} — {availModal.specialization}</p>

            <div className="space-y-4">
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <span className="text-sm font-medium text-gray-700 flex-1">Doctor is currently available</span>
                <button
                  onClick={() => setAvailForm(prev => ({ ...prev, isAvailable: !prev.isAvailable }))}
                  className={`relative w-12 h-6 rounded-full transition-colors ${availForm.isAvailable ? 'bg-green-500' : 'bg-gray-300'}`}>
                  <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${availForm.isAvailable ? 'translate-x-6' : 'translate-x-0.5'}`} />
                </button>
              </div>

              {!availForm.isAvailable && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Reason for unavailability *</label>
                    <input className="input-field" placeholder="e.g. Medical emergency, On leave..." value={availForm.unavailableReason}
                      onChange={e => setAvailForm(prev => ({ ...prev, unavailableReason: e.target.value }))} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Unavailable until (optional)</label>
                    <input type="date" className="input-field" value={availForm.unavailableUntil}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={e => setAvailForm(prev => ({ ...prev, unavailableUntil: e.target.value }))} />
                  </div>
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
                    <p className="font-semibold mb-1">⚠️ What will happen:</p>
                    <ul className="space-y-0.5 text-amber-700">
                      <li>• All active appointments will be auto-rescheduled to the next available slot</li>
                      <li>• Patients with no available slot will have appointments cancelled</li>
                      <li>• All affected patients will receive notifications automatically</li>
                    </ul>
                  </div>
                </>
              )}
            </div>

            <div className="flex gap-3 mt-5">
              <button onClick={handleAvailToggle} disabled={loading}
                className={`flex-1 font-semibold py-2.5 px-4 rounded-xl transition-all ${availForm.isAvailable ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-red-500 hover:bg-red-600 text-white'}`}>
                {loading ? 'Saving...' : availForm.isAvailable ? '✅ Mark as Available' : '⚠️ Mark as Unavailable'}
              </button>
              <button onClick={() => setAvailModal(null)} className="btn-secondary px-5">Cancel</button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-gray-900">Admin Dashboard</h1>
            <p className="text-gray-500 mt-1">Welcome, {user?.name} · Full system control</p>
          </div>
          <div className="hidden md:flex items-center gap-2 bg-red-50 border border-red-100 rounded-xl px-4 py-2">
            <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center font-bold text-red-700">{user?.name?.charAt(0)}</div>
            <div>
              <p className="text-xs font-bold text-red-800">{user?.name}</p>
              <p className="text-xs text-red-600">Administrator</p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-white rounded-2xl p-1.5 border border-gray-100 shadow-sm mb-8 overflow-x-auto">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex-shrink-0 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all
                ${tab === t ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'}`}>
              {t === 'Overview' && '📊 '}{t === 'Doctors' && '👨‍⚕️ '}{t === 'Slots' && '🕐 '}
              {t === 'Appointments' && '📅 '}{t === 'Patients' && '👥 '}{t === 'Admins' && '🔐 '}
              {t === 'Notifications' && '🔔 '}{t}
            </button>
          ))}
        </div>

        {/* ───── OVERVIEW ───── */}
        {tab === 'Overview' && (
          <div className="animate-fade-in space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label:'Total Doctors', value:stats?.totalDoctors, icon:'👨‍⚕️', cls:'from-blue-50 to-blue-100 text-blue-700' },
                { label:'Total Patients', value:stats?.totalPatients, icon:'👥', cls:'from-teal-50 to-teal-100 text-teal-700' },
                { label:'Total Appointments', value:stats?.totalAppointments, icon:'📅', cls:'from-purple-50 to-purple-100 text-purple-700' },
                { label:"Today's Appointments", value:stats?.todayAppointments, icon:'⏰', cls:'from-amber-50 to-amber-100 text-amber-700' },
              ].map(s => (
                <div key={s.label} className={`card bg-gradient-to-br ${s.cls} border-0`}>
                  <div className="text-3xl mb-2">{s.icon}</div>
                  <div className="text-3xl font-bold">{s.value ?? '—'}</div>
                  <div className="text-sm font-medium opacity-75 mt-1">{s.label}</div>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label:'Booked', value:stats?.booked, cls:'bg-blue-50 text-blue-700' },
                { label:'Confirmed', value:stats?.confirmed, cls:'bg-teal-50 text-teal-700' },
                { label:'Completed', value:stats?.completed, cls:'bg-green-50 text-green-700' },
                { label:'Cancelled', value:stats?.cancelled, cls:'bg-red-50 text-red-700' },
              ].map(s => (
                <div key={s.label} className={`card ${s.cls} border-0 text-center`}>
                  <div className="text-2xl font-bold">{s.value ?? '—'}</div>
                  <div className="text-sm font-medium mt-0.5">{s.label}</div>
                </div>
              ))}
            </div>
            <div className="card">
              <h2 className="font-bold text-gray-800 mb-4">Recent Appointments</h2>
              <div className="space-y-2.5">
                {appointments.slice(0,6).map(a => (
                  <div key={a._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                    <div>
                      <p className="font-medium text-gray-800 text-sm">{a.patient_id?.name} → Dr. {a.doctor_id?.name}</p>
                      <p className="text-xs text-gray-400">{a.appointment_date} · {a.start_time} · {a.doctor_id?.specialization}</p>
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                ))}
                {appointments.length === 0 && <p className="text-center text-gray-400 py-6">No appointments yet</p>}
              </div>
            </div>
          </div>
        )}

        {/* ───── DOCTORS ───── */}
        {tab === 'Doctors' && (
          <div className="animate-fade-in">
            <div className="flex justify-between items-center mb-5">
              <h2 className="font-bold text-gray-800 text-lg">Doctors ({doctors.length})</h2>
              <button onClick={() => openDoctorForm()} className="btn-primary text-sm">+ Add Doctor</button>
            </div>

            {showDoctorForm && (
              <div className="card mb-6 border-blue-100 bg-blue-50/50">
                <h3 className="font-bold text-gray-800 mb-4">{editDoctor ? 'Edit Doctor' : 'Add New Doctor'}</h3>
                <form onSubmit={handleDocSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                      <input className="input-field" value={docForm.name} onChange={e => setDocForm({...docForm,name:e.target.value})} required /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                      <input type="email" className="input-field" value={docForm.email} onChange={e => setDocForm({...docForm,email:e.target.value})} required disabled={!!editDoctor} /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Phone (10 digits) *</label>
                      <input className="input-field" value={docForm.phone} onChange={e => setDocForm({...docForm,phone:e.target.value})} maxLength={10} required /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Experience (years) *</label>
                      <input type="number" className="input-field" value={docForm.experience} onChange={e => setDocForm({...docForm,experience:e.target.value})} min={0} required /></div>
                    <div className="col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Specialization *</label>
                      <select className="input-field" value={docForm.specialization} onChange={e => setDocForm({...docForm,specialization:e.target.value})} required>
                        <option value="">Select specialization</option>
                        {SPECS.map(s => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                    <div className="col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-2">Available Days *</label>
                      <div className="flex flex-wrap gap-2">
                        {DAYS.map(d => (
                          <button type="button" key={d} onClick={() => toggleDay(d)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all
                              ${docForm.availableDays.includes(d) ? 'bg-blue-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:border-blue-300'}`}>
                            {d.slice(0,3)}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Bio (optional)</label>
                      <textarea className="input-field resize-none" rows={2} value={docForm.bio} onChange={e => setDocForm({...docForm,bio:e.target.value})} /></div>
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Saving...' : editDoctor ? 'Update Doctor' : 'Save Doctor'}</button>
                    <button type="button" onClick={() => { setShowDoctorForm(false); setEditDoctor(null); }} className="btn-secondary">Cancel</button>
                  </div>
                </form>
              </div>
            )}

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {doctors.map(doc => (
                <div key={doc._id} className={`card transition-shadow relative ${doc.isAvailable === false ? 'border-red-100 bg-red-50/20' : 'hover:shadow-md'}`}>
                  {/* Availability indicator */}
                  <div className={`absolute top-3 right-3 w-2.5 h-2.5 rounded-full ${doc.isAvailable !== false ? 'bg-green-400' : 'bg-red-400'}`} title={doc.isAvailable !== false ? 'Available' : 'Unavailable'} />

                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold ${doc.isAvailable === false ? 'bg-gray-400' : 'bg-gradient-to-br from-blue-500 to-teal-500'}`}>
                      {doc.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-gray-800">Dr. {doc.name}</p>
                      <p className="text-blue-600 text-xs font-medium">{doc.specialization}</p>
                    </div>
                  </div>

                  {doc.isAvailable === false && (
                    <div className="mb-3 bg-red-50 border border-red-100 rounded-lg px-2.5 py-1.5 text-xs text-red-700">
                      ⚠️ {doc.unavailableReason || 'Unavailable'}
                      {doc.unavailableUntil && ` · Until ${doc.unavailableUntil}`}
                    </div>
                  )}

                  <div className="text-sm text-gray-500 space-y-1 mb-3">
                    <p>📧 {doc.email}</p>
                    <p>📞 {doc.phone}</p>
                    <p>🏥 {doc.experience} yrs experience</p>
                    <p className="truncate">📅 {doc.availableDays.join(', ')}</p>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    <button onClick={() => openDoctorForm(doc)} className="btn-secondary text-xs py-1.5 px-2">✏️ Edit</button>
                    <button onClick={() => openAvailModal(doc)}
                      className={`text-xs py-1.5 px-2 rounded-xl font-semibold transition-all
                        ${doc.isAvailable !== false ? 'bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-200' : 'bg-green-50 text-green-700 hover:bg-green-100 border border-green-200'}`}>
                      {doc.isAvailable !== false ? '⚠️ Unavail' : '✅ Avail'}
                    </button>
                    <button onClick={() => handleDeleteDoctor(doc._id)} className="btn-danger text-xs py-1.5 px-2">🗑 Del</button>
                  </div>
                </div>
              ))}
              {doctors.length === 0 && <div className="col-span-3 text-center py-12 text-gray-400">No doctors added yet. Click "+ Add Doctor" to get started.</div>}
            </div>
          </div>
        )}

        {/* ───── SLOTS ───── */}
        {tab === 'Slots' && (
          <div className="animate-fade-in">
            <div className="flex justify-between items-center mb-5">
              <h2 className="font-bold text-gray-800 text-lg">Appointment Slots ({slots.length})</h2>
              <button onClick={() => setShowSlotForm(!showSlotForm)} className="btn-primary text-sm">+ Create Slot</button>
            </div>

            {showSlotForm && (
              <div className="card mb-6 border-teal-100 bg-teal-50/50">
                <h3 className="font-bold text-gray-800 mb-4">Create New Slot</h3>
                <form onSubmit={handleSlotSubmit} className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Select Doctor *</label>
                    <select className="input-field" value={slotForm.doctor_id} onChange={e => setSlotForm({...slotForm,doctor_id:e.target.value})} required>
                      <option value="">Choose a doctor...</option>
                      {doctors.map(d => <option key={d._id} value={d._id}>Dr. {d.name} — {d.specialization}</option>)}
                    </select>
                  </div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                    <input type="date" className="input-field" value={slotForm.date} min={new Date().toISOString().split('T')[0]} onChange={e => setSlotForm({...slotForm,date:e.target.value})} required /></div>
                  <div></div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-1">Start Time *</label>
                    <input type="time" className="input-field" value={slotForm.start_time} onChange={e => setSlotForm({...slotForm,start_time:e.target.value})} required /></div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-1">End Time *</label>
                    <input type="time" className="input-field" value={slotForm.end_time} onChange={e => setSlotForm({...slotForm,end_time:e.target.value})} required /></div>
                  <div className="col-span-2 flex gap-3">
                    <button type="submit" disabled={loading} className="btn-success">{loading ? 'Creating...' : '✅ Create Slot'}</button>
                    <button type="button" onClick={() => setShowSlotForm(false)} className="btn-secondary">Cancel</button>
                  </div>
                </form>
              </div>
            )}

            <div className="card overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    {['Doctor','Specialization','Date','Start','End','Status','Action'].map(h => (
                      <th key={h} className="text-left py-3 px-3 text-gray-500 font-semibold text-xs uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {slots.map(s => (
                    <tr key={s._id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="py-3 px-3 font-medium text-gray-800">Dr. {s.doctor_id?.name}</td>
                      <td className="py-3 px-3 text-gray-500">{s.doctor_id?.specialization}</td>
                      <td className="py-3 px-3 text-gray-600">{s.date}</td>
                      <td className="py-3 px-3 text-gray-600">{s.start_time}</td>
                      <td className="py-3 px-3 text-gray-600">{s.end_time}</td>
                      <td className="py-3 px-3">
                        <span className={s.isBooked ? 'badge-cancelled' : 'badge-completed'}>{s.isBooked ? 'Booked' : 'Available'}</span>
                      </td>
                      <td className="py-3 px-3">
                        {!s.isBooked && (
                          <button onClick={() => handleDeleteSlot(s._id)} className="text-red-500 hover:underline text-xs font-medium">Delete</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {slots.length === 0 && <div className="text-center py-10 text-gray-400">No slots created yet. Add a doctor first, then create their slots.</div>}
            </div>
          </div>
        )}

        {/* ───── APPOINTMENTS ───── */}
        {tab === 'Appointments' && (
          <div className="animate-fade-in">
            <div className="flex justify-between items-center mb-5">
              <h2 className="font-bold text-gray-800 text-lg">All Appointments ({appointments.length})</h2>
            </div>
            <div className="card overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100">
                    {['Patient','Doctor','Date','Time','Status','Postponed','Update','Action'].map(h => (
                      <th key={h} className="text-left py-3 px-3 text-gray-500 font-semibold text-xs uppercase">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {appointments.map(a => (
                    <tr key={a._id} className={`border-b border-gray-50 hover:bg-gray-50 ${a.isPostponed ? 'bg-amber-50/40' : ''}`}>
                      <td className="py-3 px-3">
                        <p className="font-medium text-gray-800">{a.patient_id?.name}</p>
                        <p className="text-xs text-gray-400">{a.patient_id?.phone}</p>
                      </td>
                      <td className="py-3 px-3">
                        <p className="text-gray-700">Dr. {a.doctor_id?.name}</p>
                        <p className="text-xs text-gray-400">{a.doctor_id?.specialization}</p>
                      </td>
                      <td className="py-3 px-3 text-gray-600">{a.appointment_date}</td>
                      <td className="py-3 px-3 text-gray-600 whitespace-nowrap">{a.start_time} – {a.end_time}</td>
                      <td className="py-3 px-3"><StatusBadge status={a.status} /></td>
                      <td className="py-3 px-3">
                        {a.isPostponed ? (
                          <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-semibold whitespace-nowrap">⚠️ Rescheduled</span>
                        ) : <span className="text-xs text-gray-300">—</span>}
                      </td>
                      <td className="py-3 px-3">
                        {!['Completed','Cancelled'].includes(a.status) && (
                          <select value={a.status} onChange={e => handleStatusChange(a._id, e.target.value)}
                            className="text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white">
                            <option value="Booked">Booked</option>
                            <option value="Confirmed">Confirmed</option>
                            <option value="Completed">Completed</option>
                          </select>
                        )}
                      </td>
                      <td className="py-3 px-3">
                        {!['Completed','Cancelled'].includes(a.status) && (
                          <button onClick={() => handleCancelAppt(a._id)} className="text-red-500 hover:underline text-xs font-medium">Cancel</button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {appointments.length === 0 && <div className="text-center py-10 text-gray-400">No appointments yet</div>}
            </div>
          </div>
        )}

        {/* ───── PATIENTS ───── */}
        {tab === 'Patients' && (
          <div className="animate-fade-in">
            <div className="flex justify-between items-center mb-5">
              <h2 className="font-bold text-gray-800 text-lg">Registered Patients ({patients.length})</h2>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {patients.map(p => (
                <div key={p._id} className="card hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-11 h-11 bg-gradient-to-br from-teal-400 to-blue-500 rounded-xl flex items-center justify-center text-white font-bold">
                      {p.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-gray-800">{p.name}</p>
                      <p className="text-gray-400 text-xs capitalize">{p.gender}, {p.age} yrs</p>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500 space-y-1 mb-3">
                    <p>📧 {p.email}</p>
                    <p>📞 {p.phone}</p>
                    <p className="text-xs text-gray-400">Joined {new Date(p.createdAt).toLocaleDateString()}</p>
                  </div>
                  <button onClick={() => handleDeletePatient(p._id)} className="btn-danger text-xs py-1.5 px-3 w-full">🗑 Delete Patient</button>
                </div>
              ))}
              {patients.length === 0 && <div className="col-span-3 text-center py-10 text-gray-400">No patients registered yet</div>}
            </div>
          </div>
        )}

        {/* ───── ADMINS ───── */}
        {tab === 'Admins' && (
          <div className="animate-fade-in">
            <div className="flex justify-between items-center mb-5">
              <div>
                <h2 className="font-bold text-gray-800 text-lg">Admin Accounts ({admins.length})</h2>
                <p className="text-sm text-gray-500 mt-0.5">Only admins can create or delete other admin accounts</p>
              </div>
              <button onClick={() => setShowAdminForm(!showAdminForm)} className="btn-primary text-sm">+ Create Admin</button>
            </div>

            {showAdminForm && (
              <div className="card mb-6 border-red-100 bg-red-50/40">
                <h3 className="font-bold text-gray-800 mb-1">Create New Admin Account</h3>
                <p className="text-sm text-gray-500 mb-4">This account will have full system access. Use carefully.</p>
                <form onSubmit={handleAdminSubmit} className="grid grid-cols-2 gap-4">
                  <div><label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                    <input className="input-field" value={adminForm.name} onChange={e => setAdminForm({...adminForm,name:e.target.value})} placeholder="Admin Name" required /></div>
                  <div><label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                    <input type="email" className="input-field" value={adminForm.email} onChange={e => setAdminForm({...adminForm,email:e.target.value})} placeholder="admin@hospital.com" required /></div>
                  <div className="col-span-2"><label className="block text-sm font-medium text-gray-700 mb-1">Password (min 6 chars) *</label>
                    <input type="password" className="input-field" value={adminForm.password} onChange={e => setAdminForm({...adminForm,password:e.target.value})} placeholder="••••••••" required /></div>
                  <div className="col-span-2 flex gap-3">
                    <button type="submit" disabled={loading} className="bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 px-5 rounded-xl transition-all">
                      {loading ? 'Creating...' : '🔐 Create Admin'}
                    </button>
                    <button type="button" onClick={() => setShowAdminForm(false)} className="btn-secondary">Cancel</button>
                  </div>
                </form>
              </div>
            )}

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {admins.map(a => (
                <div key={a._id} className={`card ${a._id === user?.id ? 'border-red-200 bg-red-50/30' : 'hover:shadow-md'} transition-shadow`}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-11 h-11 bg-gradient-to-br from-red-400 to-red-600 rounded-xl flex items-center justify-center text-white font-bold">
                      {a.name.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-gray-800">{a.name}</p>
                        {a._id === user?.id && <span className="text-xs bg-red-100 text-red-700 px-1.5 py-0.5 rounded-full font-semibold">You</span>}
                      </div>
                      <p className="text-red-600 text-xs font-medium">Administrator</p>
                    </div>
                  </div>
                  <div className="text-sm text-gray-500 space-y-1 mb-3">
                    <p>📧 {a.email}</p>
                    <p className="text-xs text-gray-400">Created {new Date(a.createdAt).toLocaleDateString()}</p>
                  </div>
                  {a._id !== user?.id ? (
                    <button onClick={() => handleDeleteAdmin(a._id)} className="btn-danger text-xs py-1.5 px-3 w-full">🗑 Delete Admin</button>
                  ) : (
                    <div className="bg-red-50 border border-red-100 rounded-xl py-1.5 text-center text-xs text-red-400 font-medium">Your account — cannot delete</div>
                  )}
                </div>
              ))}
              {admins.length === 0 && <div className="col-span-3 text-center py-10 text-gray-400">No admins found</div>}
            </div>
          </div>
        )}

        {/* ───── NOTIFICATIONS ───── */}
        {tab === 'Notifications' && (
          <div className="animate-fade-in">
            <div className="flex justify-between items-center mb-5">
              <div>
                <h2 className="font-bold text-gray-800 text-lg">Send Notifications</h2>
                <p className="text-sm text-gray-500 mt-0.5">Manually send a notification to any patient</p>
              </div>
              <button onClick={() => setShowNotifForm(!showNotifForm)} className="btn-primary text-sm">+ Send Notification</button>
            </div>

            {showNotifForm && (
              <div className="card mb-6 border-blue-100 bg-blue-50/40">
                <h3 className="font-bold text-gray-800 mb-4">Compose Notification</h3>
                <form onSubmit={handleSendNotif} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Select Patient *</label>
                    <select className="input-field" value={notifForm.patient_id} onChange={e => setNotifForm({...notifForm,patient_id:e.target.value})} required>
                      <option value="">Choose a patient...</option>
                      {patients.map(p => <option key={p._id} value={p._id}>{p.name} — {p.email}</option>)}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
                      <input className="input-field" value={notifForm.title} onChange={e => setNotifForm({...notifForm,title:e.target.value})} placeholder="Notification title" required /></div>
                    <div><label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                      <select className="input-field" value={notifForm.type} onChange={e => setNotifForm({...notifForm,type:e.target.value})}>
                        <option value="info">ℹ️ Info</option>
                        <option value="warning">⚠️ Warning</option>
                        <option value="success">✅ Success</option>
                        <option value="error">❌ Alert</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Message *</label>
                    <textarea className="input-field resize-none" rows={3} value={notifForm.message} onChange={e => setNotifForm({...notifForm,message:e.target.value})} placeholder="Write your notification message..." required />
                  </div>
                  <div className="flex gap-3">
                    <button type="submit" disabled={loading} className="btn-primary">{loading ? 'Sending...' : '🔔 Send Notification'}</button>
                    <button type="button" onClick={() => setShowNotifForm(false)} className="btn-secondary">Cancel</button>
                  </div>
                </form>
              </div>
            )}

            {/* Info about automatic notifications */}
            <div className="card bg-gradient-to-br from-blue-50 to-teal-50 border-blue-100">
              <h3 className="font-semibold text-gray-800 mb-3">🤖 Automatic Notifications</h3>
              <p className="text-sm text-gray-600 mb-3">The system automatically sends notifications to patients in these situations:</p>
              <div className="grid md:grid-cols-2 gap-3 text-sm">
                {[
                  { icon:'⚠️', title:'Appointment Rescheduled', desc:'When a doctor is marked unavailable and an appointment is moved to a new time slot.' },
                  { icon:'❌', title:'Appointment Cancelled', desc:'When a doctor is unavailable and no future slots are available to reschedule.' },
                  { icon:'✅', title:'Doctor Available Again', desc:'When a doctor is marked back as available — patients with rescheduled appointments are informed.' },
                ].map(item => (
                  <div key={item.title} className="bg-white rounded-xl p-3 border border-gray-100">
                    <p className="font-semibold text-gray-700 mb-1">{item.icon} {item.title}</p>
                    <p className="text-xs text-gray-500">{item.desc}</p>
                  </div>
                ))}
                <div className="bg-white rounded-xl p-3 border border-gray-100">
                  <p className="font-semibold text-gray-700 mb-1">📢 Manual Notifications</p>
                  <p className="text-xs text-gray-500">Use the form above to send any custom notification to a patient anytime.</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
