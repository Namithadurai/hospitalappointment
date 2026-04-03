import React from 'react';

export default function StatusBadge({ status }) {
  const map = {
    Booked: 'badge-booked',
    Confirmed: 'badge-confirmed',
    Completed: 'badge-completed',
    Cancelled: 'badge-cancelled',
  };
  return <span className={map[status] || 'badge-booked'}>{status}</span>;
}
