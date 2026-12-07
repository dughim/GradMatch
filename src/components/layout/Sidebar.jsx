import React from 'react';
import {
  Briefcase,
  ChartNoAxesCombined,
  ClipboardCheck,
  Home,
  Lightbulb,
  Mail,
  Settings,
  Sparkles,
  User,
  Users,
  UsersRound,
  X,
} from 'lucide-react';

const studentLinks = [
  ['Home', Home],
  ['Find Teammates', Users],
  ['Find Teams', UsersRound],
  ['My Requests', Mail],
  ['My Team', Briefcase],
  ['Profile', User],
];

const supervisorLinks = [
  ['Dashboard', Home],
  ['Recommendations', Sparkles],
  ['Project Ideas', Lightbulb],
  ['My Teams', Users],
  ['Evaluations', ClipboardCheck],
  ['Settings', Settings],
];

const adminLinks = [
  ['Dashboard', Home],
  ['Students', Users],
  ['Teams', UsersRound],
  ['Supervisors', User],
  ['Evaluations', ClipboardCheck],
  ['Analytics', ChartNoAxesCombined],
  ['Settings', Settings],
];

export default function Sidebar({ page, setPage, role, isOpen = false, onClose }) {
  const links = role === 'Student' ? studentLinks : role === 'Supervisor' ? supervisorLinks : adminLinks;

  return (
    <aside
      id="app-sidebar"
      className={`fixed left-0 top-16 z-40 h-[calc(100vh-4rem)] w-52 shrink-0 overflow-y-auto bg-navy2 p-3 text-white transition-transform duration-200 md:top-0 md:z-20 md:h-screen md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
    >
      <div className="mb-4 flex items-center justify-between px-3 pt-3">
        <div className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-200">
          {role} Portal
        </div>
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="rounded-md p-1 text-blue-100 hover:bg-white/10 md:hidden"
        >
          <X size={18} />
        </button>
      </div>
      <nav className="space-y-1" aria-label={`${role} navigation`}>
        {links.map(([label, Icon]) => (
          <button
            key={label}
            onClick={() => {
              if (label !== 'Dashboard') {
                setPage(label);
                onClose?.();
                return;
              }
              setPage(
                role === 'Supervisor'
                  ? 'Supervisor Dashboard'
                  : role === 'Student'
                    ? 'Dashboard'
                    : 'Admin Dashboard',
              );
              onClose?.();
            }}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition ${page === label || (page === 'Dashboard' && label === 'Home') ? 'bg-gold text-navy' : 'text-blue-50 hover:bg-white/10'}`}
          >
            <Icon size={16} />
            {label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
