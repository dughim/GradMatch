import React from 'react';
import {
  Briefcase,
  ChartNoAxesCombined,
  ClipboardCheck,
  ClipboardList,
  Home,
  Mail,
  User,
  Users,
  UsersRound,
  X,
} from 'lucide-react';
import { IconButton, NavItem } from '../ui/index.jsx';

const studentLinks = [
  ['Home', Home],
  ['Find Teammates', Users],
  ['Find Teams', UsersRound],
  ['My Requests', Mail],
  ['My Team', Briefcase],
  ['My Schedule', 'My Schedule', ClipboardList],
  ['Profile', User],
];

const supervisorLinks = [
  ['Supervisor Dashboard', 'Supervisor Dashboard', Home],
  ['My Teams', 'My Teams', Users],
  ['My Evaluation', 'Evaluations', ClipboardCheck],
  ['Profile', 'Profile', User],
];

const adminLinks = [
  ['Admin Dashboard', 'Admin Dashboard', Home],
  ['Students', 'Students', Users],
  ['Teams', 'Teams', UsersRound],
  ['Supervisors', 'Supervisors', User],
  ['Supervisor Requests', 'Supervisor Requests', ClipboardList],
  ['Analytics', 'Analytics', ChartNoAxesCombined],
];

export default function Sidebar({
  page,
  setPage,
  role,
  isOpen = false,
  onClose,
  pendingEvaluationsCount = 0,
  supervisedTeamsCount = 0,
}) {
  const links = role === 'Student'
    ? studentLinks.map(([label, destinationOrIcon, MaybeIcon]) => [label, MaybeIcon ? destinationOrIcon : (label === 'Home' ? 'Dashboard' : label), MaybeIcon || destinationOrIcon])
    : role === 'Supervisor'
      ? supervisorLinks
      : adminLinks;

  return (
    <aside
      id="app-sidebar"
      className={`fixed left-0 top-16 z-40 h-[calc(100vh-4rem)] w-52 shrink-0 overflow-y-auto bg-navy2 p-3 text-white transition-transform duration-200 md:top-0 md:z-20 md:h-screen md:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
    >
      <div className="mb-4 flex items-center justify-between px-3 pt-3">
        <div className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-200">
          {role} Portal
        </div>
        <IconButton
          label="Close navigation"
          onClick={onClose}
          className="!bg-transparent text-blue-100 hover:!bg-white/10 md:hidden"
        >
          <X size={18} />
        </IconButton>
      </div>
      <nav className="space-y-1" aria-label={`${role} navigation`}>
        {links.map(([label, destination, Icon]) => {
          const active = page === destination
            || (role === 'Supervisor' && page === 'Supervisor Profile Wizard' && destination === 'Profile');
          const badge = role === 'Supervisor' && destination === 'Evaluations'
            ? <span className="rounded bg-gold px-1.5 py-0.5 text-[10px] font-bold text-navy">{pendingEvaluationsCount}</span>
            : role === 'Supervisor' && destination === 'My Teams'
              ? <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold text-blue-50">{supervisedTeamsCount}</span>
              : undefined;

          return (
          <NavItem
            key={destination}
            Icon={Icon}
            active={active}
            badge={badge}
            onClick={() => {
              setPage(destination);
              onClose?.();
            }}
          >
            {label}
          </NavItem>
          );
        })}
      </nav>
    </aside>
  );
}
