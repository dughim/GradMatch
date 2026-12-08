import React, { useState } from 'react';
import Header from './Header.jsx';
import Sidebar from './Sidebar.jsx';

export default function AppLayout({
  children,
  page,
  setPage,
  role,
  setRole,
  fullWidth = false,
  pendingEvaluationsCount = 0,
  supervisedTeamsCount = 0,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <Header
        page={page}
        setPage={setPage}
        role={role}
        setRole={setRole}
        hasSidebar={!fullWidth}
        sidebarOpen={sidebarOpen}
        onMenuClick={() => setSidebarOpen((open) => !open)}
      />
      {!fullWidth && (
        <>
          <Sidebar
            page={page}
            setPage={setPage}
            role={role}
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            pendingEvaluationsCount={pendingEvaluationsCount}
            supervisedTeamsCount={supervisedTeamsCount}
          />
          {sidebarOpen && (
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-x-0 bottom-0 top-16 z-30 bg-black/40 md:hidden"
            />
          )}
        </>
      )}

      <main
        className={`min-h-[calc(100vh-64px)] min-w-0 ${fullWidth ? 'p-0' : 'p-4 md:ml-52 md:p-7'}`}
      >
        <div className={fullWidth ? 'w-full' : 'mx-auto max-w-6xl'}>
          {children}
        </div>
      </main>

      <footer
        className={`border-t border-slate-200 bg-white px-6 py-4 text-center text-[10px] text-slate-400 ${fullWidth ? '' : 'md:ml-52'}`}
      >
        GradMatch · Interactive UI Prototype · Demo data only · JUST-inspired academic visual identity
      </footer>
    </div>
  );
}
