import React from 'react';
import { GraduationCap, Menu, X } from 'lucide-react';
import { HeaderLink, IconButton, Select } from '../ui/index.jsx';

const studentNavigationLinks = [
  ['Home', 'Dashboard'],
  ['Find Teammates', 'Find Teammates'],
  ['Find Teams', 'Find Teams'],
  ['My Team', 'My Team'],
];

const supervisorNavigationLinks = [
  ['Home', 'Supervisor Dashboard'],
  ['My Teams', 'My Teams'],
  ['Evaluation Team', 'Evaluations'],
  ['Profile', 'Profile'],
];

const adminNavigationLinks = [
  ['Home', 'Admin Dashboard'],
  ['Students', 'Students'],
  ['Teams', 'Teams'],
  ['Supervisors', 'Supervisors'],
  ['Supervisor Requests', 'Supervisor Requests'],
  ['Analytics', 'Analytics'],
];

export default function Header({
  page,
  setPage,
  role,
  setRole,
  hasSidebar = false,
  sidebarOpen = false,
  onMenuClick,
}) {
  const homePage =
    role === 'Supervisor'
      ? 'Supervisor Dashboard'
      : role === 'Admin'
        ? 'Admin Dashboard'
        : 'Dashboard';

  const navigationLinks =
    role === 'Supervisor'
      ? supervisorNavigationLinks
      : role === 'Admin'
        ? adminNavigationLinks
        : studentNavigationLinks;

  return (
    <header
      className={`sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-navy px-4 text-white shadow-md md:px-7 ${hasSidebar ? 'md:ml-52' : ''}`}
    >
      <div className="flex items-center gap-2">
        {hasSidebar && (
          <IconButton
            label={sidebarOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={sidebarOpen}
            aria-controls="app-sidebar"
            onClick={onMenuClick}
            className="!h-9 !w-9 !bg-transparent !px-0 text-white hover:!bg-white/10 md:hidden"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </IconButton>
        )}

        <button
          type="button"
          className="flex items-center gap-2"
          onClick={() => setPage(role === 'Student' ? 'Landing' : homePage)}
        >
          <GraduationCap size={28} />
          <span className="text-xl font-extrabold tracking-tight">
            Grad<span className="text-gold">Match</span>
          </span>
        </button>
      </div>

      <nav className="hidden items-center gap-6 lg:flex">
        {navigationLinks.map(([label, destination]) => (
          <HeaderLink
            key={destination}
            active={page === (label === 'Home' ? homePage : destination)}
            onClick={() => setPage(label === 'Home' ? homePage : destination)}
          >
            {label}
          </HeaderLink>
        ))}
      </nav>

      <div className="flex items-center gap-3">
        <Select
          aria-label="Portal role"
          value={role}
          onChange={(event) => {
            const nextRole = event.target.value;
            setRole(nextRole);
            setPage(
              nextRole === 'Supervisor'
                ? 'Supervisor Dashboard'
                : nextRole === 'Admin'
                  ? 'Admin Dashboard'
                  : 'Dashboard',
            );
          }}
          className="gm-header-select"
        >
          <option>Student</option>
          <option>Supervisor</option>
          <option>Admin</option>
        </Select>

        <span className="hidden whitespace-nowrap text-[11px] font-medium text-blue-100 sm:block">
          Jordan University of Science and Technology
        </span>

        <img
          src="https://media.discordapp.net/attachments/1175473010371731597/1579927216391983184/LOGO_JUST.png?ex=6b199d62&is=6b184be2&hm=5feec173664d75cda22834b0696ca4ec2d2683562af8dbdaf1753ce9c489be2c&format=webp&quality=lossless"
          alt="Jordan University of Science and Technology logo"
          className="h-11 w-11 object-contain"
        />
      </div>
    </header>
  );
}
