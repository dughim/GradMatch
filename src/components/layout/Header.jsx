
import React from 'react';
import { GraduationCap, Menu, X } from 'lucide-react';

const navigationLinks = [
  ['Home', 'Dashboard'],
  ['Find Teammates', 'Find Teammates'],
  ['Find Teams', 'Find Teams'],
  ['My Team', 'My Team'],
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
      : role === 'Department Admin'
        ? 'Admin Dashboard'
        : 'Dashboard';

  return (
    <header
      className={`sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-navy px-4 text-white shadow-md md:px-7 ${
        hasSidebar ? 'md:ml-52' : ''
      }`}
    >
      {/* Logo and Mobile Menu */}
      <div className="flex items-center gap-2">
        {hasSidebar && (
          <button
            type="button"
            aria-label={sidebarOpen ? 'Close navigation' : 'Open navigation'}
            aria-expanded={sidebarOpen}
            aria-controls="app-sidebar"
            onClick={onMenuClick}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-white hover:bg-white/10 md:hidden"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        )}

        <button
          className="flex items-center gap-2"
          onClick={() => setPage('Landing')}
        >
          <GraduationCap size={28} />

          <span className="text-xl font-extrabold tracking-tight">
            Grad<span className="text-gold">Match</span>
          </span>
        </button>
      </div>

      {/* Main Navigation */}
      <nav className="hidden items-center gap-6 lg:flex">
        {navigationLinks.map(([label, destination]) => (
          <button
            key={destination}
            onClick={() =>
              setPage(label === 'Home' ? homePage : destination)
            }
            className={`text-xs font-semibold hover:text-gold ${
              page === (label === 'Home' ? homePage : destination)
                ? 'text-gold'
                : 'text-white'
            }`}
          >
            {label}
          </button>
        ))}
      </nav>

      {/* Right Side */}
      <div className="flex items-center gap-3">
        {/* Fixed Student Role - No Dropdown */}
        <span className="rounded-md border border-white/30 px-3 py-1.5 text-[10px] font-medium text-white">
          Student
        </span>

        <span className="hidden text-right text-[10px] leading-tight text-blue-100 sm:block">
          Jordan University of<br />
          Science and Technology
        </span>

        <div className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-gold bg-white text-[10px] font-black text-navy">
          JUST
        </div>
      </div>
    </header>
  );
}
