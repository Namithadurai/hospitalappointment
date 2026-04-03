import React from 'react';

export default function AppointmentSlip({ appointment, onClose }) {
  const handlePrint = () => window.print();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 px-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 animate-slide-up">
        {/* Printable area */}
        <div id="appointment-slip" className="print-only">
          <div style={{ fontFamily: 'Arial, sans-serif', maxWidth: '400px', margin: '0 auto', padding: '20px', border: '2px solid #2563eb', borderRadius: '12px' }}>
            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
              <h1 style={{ color: '#2563eb', fontSize: '22px', fontWeight: 'bold', margin: 0 }}>MediBook Hospital</h1>
              <p style={{ color: '#64748b', fontSize: '12px', margin: '4px 0 0' }}>Appointment Confirmation Slip</p>
            </div>
            <hr style={{ borderColor: '#e2e8f0', margin: '12px 0' }} />
            <table style={{ width: '100%', fontSize: '13px', borderCollapse: 'collapse' }}>
              {[
                ['Appointment ID', appointment._id?.slice(-8).toUpperCase()],
                ['Patient Name', appointment.patient_id?.name || 'N/A'],
                ['Doctor', appointment.doctor_id?.name || 'N/A'],
                ['Specialization', appointment.doctor_id?.specialization || 'N/A'],
                ['Date', appointment.appointment_date],
                ['Time', `${appointment.start_time} – ${appointment.end_time}`],
                ['Status', appointment.status],
              ].map(([label, value]) => (
                <tr key={label}>
                  <td style={{ padding: '6px 4px', color: '#64748b', fontWeight: '600', width: '45%' }}>{label}</td>
                  <td style={{ padding: '6px 4px', color: '#1e293b' }}>{value}</td>
                </tr>
              ))}
            </table>
            <hr style={{ borderColor: '#e2e8f0', margin: '12px 0' }} />
            <p style={{ textAlign: 'center', fontSize: '11px', color: '#94a3b8' }}>Please arrive 10 minutes before your appointment.</p>
          </div>
        </div>

        {/* Screen view */}
        <div className="text-center mb-6">
          <div className="w-14 h-14 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <svg className="w-7 h-7 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="font-display text-xl font-bold text-gray-800">Appointment Slip</h2>
          <p className="text-gray-500 text-sm">MediBook Hospital</p>
        </div>

        <div className="bg-gray-50 rounded-xl p-4 mb-4 space-y-2.5 text-sm">
          {[
            ['Appointment ID', `#${appointment._id?.slice(-8).toUpperCase()}`],
            ['Patient', appointment.patient_id?.name || 'N/A'],
            ['Doctor', appointment.doctor_id?.name || 'N/A'],
            ['Specialization', appointment.doctor_id?.specialization],
            ['Date', appointment.appointment_date],
            ['Time', `${appointment.start_time} – ${appointment.end_time}`],
            ['Status', appointment.status],
          ].map(([label, value]) => (
            <div key={label} className="flex justify-between">
              <span className="text-gray-500 font-medium">{label}</span>
              <span className="text-gray-800 font-semibold">{value}</span>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <button onClick={handlePrint} className="btn-primary flex-1 flex items-center justify-center gap-2">
            🖨️ Print Slip
          </button>
          <button onClick={onClose} className="btn-secondary flex-1">Close</button>
        </div>
      </div>
    </div>
  );
}
