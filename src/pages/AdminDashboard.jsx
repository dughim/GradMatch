import React from 'react';
import RoleDashboardView from '../components/shared/RoleDashboardView.jsx';

export default function AdminDashboard({ setPage }) {
  return <RoleDashboardView role="Admin" setPage={setPage} />;
}
