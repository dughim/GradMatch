import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Avatar, Card, Input, Pill, Select } from '../components/ui/index.jsx';
import PlaceholderView from '../components/shared/PlaceholderView.jsx';

export default function Supervisors({
  role,
  supervisors = [],
  teams = [],
  onAssignSupervisor,
}) {
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);

  const visibleSupervisors = useMemo(
    () => supervisors.filter((supervisor) => {
      const searchableText = [
        supervisor.name,
        supervisor.department,
        supervisor.specialization,
      ].join(' ').toLowerCase();
      return searchableText.includes(query.toLowerCase());
    }),
    [supervisors, query],
  );

  if (role !== 'Admin') {
    return <PlaceholderView page="Supervisors" role={role} />;
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">Supervisor Management</h1>
        <p className="mt-1 text-sm text-slate-500">
          Review academic profiles, assigned teams, and supervisor workload.
        </p>
      </div>

      <Card className="relative p-4">
        <Search size={15} className="absolute left-7 top-7 text-slate-400" />
        <Input
          className="pl-9"
          placeholder="Search supervisors..."
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        {visibleSupervisors.map((supervisor) => {
          const assignedTeams = teams.filter((team) => (team.supervisorIds || (team.supervisorId ? [team.supervisorId] : [])).includes(supervisor.id));
          const interests = supervisor.researchInterests || supervisor.interests || 'Not provided';

          return (
            <Card key={supervisor.id} className="p-5">
              <div className="flex items-start gap-3">
                <Avatar name={supervisor.name} size="lg" />
                <div className="min-w-0 flex-1">
                  <h2 className="font-bold text-navy">{supervisor.name}</h2>
                  <p className="mt-1 text-xs text-slate-500">
                    {supervisor.email || 'Email not provided'}
                  </p>
                </div>
                <Pill tone="blue">{assignedTeams.length} assigned</Pill>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                    Department / Position
                  </div>
                  <p className="mt-1 text-sm text-slate-700">
                    {supervisor.department || 'Not provided'} · {supervisor.academicPosition || 'Not provided'}
                  </p>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                    Project Work Type
                  </div>
                  <p className="mt-1 text-sm text-slate-700">
                    {supervisor.workType || 'Not provided'}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <div className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                    Specialization & Research Interests
                  </div>
                  <p className="mt-1 text-sm text-slate-700">
                    {supervisor.specialization || 'Not provided'} · {interests}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <div className="text-[10px] font-bold uppercase tracking-wide text-slate-500">
                    Assigned Teams
                  </div>
                  <p className="mt-1 text-sm text-slate-700">
                    {assignedTeams.map((team) => team.name).join(', ') || 'No teams assigned'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedId((current) => current === supervisor.id ? null : supervisor.id)}
                className="mt-4 border-t border-slate-100 pt-3 text-xs font-semibold text-blue-700 hover:underline"
              >
                {selectedId === supervisor.id ? 'Hide full profile' : 'View full profile'}
              </button>
              {selectedId === supervisor.id && (
                <div className="mt-3 rounded-lg bg-slate-50 p-4 text-sm text-slate-700">
                  <p><b className="text-navy">Skills:</b> {supervisor.skills || 'Not provided'}</p>
                  <p className="mt-2"><b className="text-navy">Biography:</b> {supervisor.biography || 'Not provided'}</p>
                  <p className="mt-2"><b className="text-navy">Supervision Preferences:</b> {supervisor.preferences || 'Not provided'}</p>
                </div>
              )}
            </Card>
          );
        })}
        {visibleSupervisors.length === 0 && (
          <Card className="p-8 text-center text-sm text-slate-500">
            No supervisors match this search.
          </Card>
        )}
      </div>

      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-bold text-navy">Supervisor Assignments</h2>
          <p className="mt-1 text-xs text-slate-500">
            Assignments update the shared team records and Supervisor portal immediately.
          </p>
        </div>
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="gm-table">
              <thead>
                <tr className="border-b bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Team</th>
                  <th className="px-4 py-3">Domain</th>
                  <th className="px-4 py-3">Assigned Supervisor</th>
                </tr>
              </thead>
              <tbody>
                {teams.map((team) => (
                  <tr key={team.id}>
                    <td className="px-4 py-3 font-semibold text-navy">{team.name}</td>
                    <td className="px-4 py-3 text-slate-600">{team.domain}</td>
                    <td className="min-w-64 px-4 py-3">
                      <Select
                        aria-label={`Assign supervisor to ${team.name}`}
                        value={team.supervisorId || ''}
                        disabled={team.members.length !== Number(team.size)}
                        onChange={(event) => onAssignSupervisor?.(team.id, event.target.value)}
                      >
                        <option value="">Unassigned</option>
                        {supervisors.map((supervisor) => (
                          <option key={supervisor.id} value={supervisor.id}>
                            {supervisor.name}
                          </option>
                        ))}
                      </Select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </section>
    </div>
  );
}
