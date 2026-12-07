import React from 'react';
import RoleDashboardView from '../components/shared/RoleDashboardView.jsx';

export default function SupervisorDashboard({ setPage }) {
  return <RoleDashboardView role="Supervisor" setPage={setPage} />;
}
