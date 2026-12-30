import React, { useMemo, useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { Avatar, Button, Card, Field, Input, Pill, Select, StatusBadge, Textarea } from '../components/ui/index.jsx';
import PlaceholderView from '../components/shared/PlaceholderView.jsx';
import StudentProfileModal from '../components/shared/StudentProfileModal.jsx';

export default function Teams({
  role,
  teams = [],
  supervisors = [],
  enhancements = {},
  onUpdateTeam,
  onAssignSupervisor,
  onAssignSupervisors,
}) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All statuses');
  const [activeTeamId, setActiveTeamId] = useState(null);
  const [editing, setEditing] = useState(false);
  const [profileStudent, setProfileStudent] = useState(null);
  const [draft, setDraft] = useState(null);
  const [currentTime, setCurrentTime] = useState(null);

useEffect(() => {
  const updateTime = () => setCurrentTime(Date.now());

  updateTime();
  const interval = setInterval(updateTime, 60000);

  return () => clearInterval(interval);
}, []);

  const activeTeam = teams.find((team) => team.id === activeTeamId);
  const assignmentClosed =currentTime !== null &&enhancements.supervisorAssignmentDeadline &&currentTime > new Date(enhancements.supervisorAssignmentDeadline).getTime();
  const visibleTeams = useMemo(
    () => teams.filter((team) => {
      const memberNames = team.members.map((member) => member.name).join(' ');
      const searchableText = `${team.name} ${team.domain} ${memberNames}`.toLowerCase();
      const matchesQuery = searchableText.includes(query.toLowerCase());
      const matchesStatus = statusFilter === 'All statuses' || team.status === statusFilter;
      return matchesQuery && matchesStatus;
    }),
    [teams, query, statusFilter],
  );

  const openEdit = (team) => {
    setActiveTeamId(team.id);
    setDraft({ ...team });
    setEditing(true);
  };

  if (role !== 'Admin') {
    return <PlaceholderView page="Teams" role={role} />;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">Team Management</h1>
          <p className="mt-1 text-sm text-slate-500">
            Review team records, member lists, recruitment, and supervisor assignments.
          </p>
        </div>
        <Pill tone="blue">{teams.length} Teams</Pill>
      </div>

      <Card className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-3 text-slate-400" />
          <Input
            className="pl-9"
            placeholder="Search teams, domains, or members..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option>All statuses</option>
          <option>Recruiting Members</option>
          <option>Not Recruiting</option>
          <option>Full</option>
        </Select>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="gm-table">
            <thead>
              <tr className="border-b bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Team</th>
                <th className="px-4 py-3">Members</th>
                <th className="px-4 py-3">Team Status</th>
                <th className="px-4 py-3">Supervisor Assignment</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleTeams.map((team) => {
                const members = team.members || [];
                const status = members.length >= team.size ? 'Full' : team.status;
                const leader = members.find((member) => member.role === 'Team Leader');

                return (
                  <tr key={team.id} className="align-top hover:bg-slate-50">
                    <td className="min-w-56 px-4 py-4">
                      <div className="font-bold text-navy">{team.name}</div>
                      <div className="mt-1 text-xs text-slate-500">{team.domain}</div>
                      <div className="mt-1 text-xs text-slate-500">
                        Leader: {leader?.name || 'Not assigned'}
                      </div>
                    </td>
                    <td className="min-w-48 px-4 py-4">
                      <div className="font-semibold text-navy">{members.length} / {team.size}</div>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {members.map((member) => (
                          <button
                            key={member.id}
                            type="button"
                            onClick={() => setProfileStudent({ ...member, teamStatus: team.name })}
                            className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-700 hover:bg-blue-100 hover:text-blue-800"
                          >
                            {member.name}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td className="min-w-40 px-4 py-4">
                      <StatusBadge status={status === 'Recruiting Members' ? 'Request Only' : status} />
                    </td>
                    <td className="min-w-52 px-4 py-4">
                      <select
                        aria-label={`Supervisors for ${team.name}`}
                        multiple
                        value={team.supervisorIds || (team.supervisorId ? [team.supervisorId] : [])}
                        disabled={members.length !== Number(team.size) || assignmentClosed}
                        onChange={(event) => onAssignSupervisors?.(team.id, [...event.target.selectedOptions].map(option => option.value))}
                        className="min-h-24 w-full rounded-lg border border-slate-200 p-2 text-sm"
                      >
                        {supervisors.map((supervisor) => (
                          <option key={supervisor.id} value={supervisor.id}>{supervisor.name}</option>
                        ))}
                      </select>
                      <div className="mt-1 text-[10px] text-slate-500">Select one or more supervisors (Ctrl/Cmd for multiple).</div>
                      {members.length !== Number(team.size) ? (
                        <div className="mt-1 text-[10px] font-semibold text-slate-500">
                          Complete team membership before assigning a supervisor.
                        </div>
                      ) : !team.supervisorId && (
                        <div className="mt-1 text-[10px] font-semibold text-amber-700">
                          Waiting for assignment
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex justify-end gap-2">
                        <Button
                          kind="outline"
                          size="sm"
                          onClick={() => {
                            setActiveTeamId(team.id);
                            setEditing(false);
                          }}
                        >
                          View Details
                        </Button>
                        <Button
                          kind="outline"
                          size="sm"
                          onClick={() => openEdit(team)}
                        >
                          Edit
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {visibleTeams.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-4 py-10 text-center text-sm text-slate-500">
                    No teams match this search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {activeTeam && !editing && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-navy/60 p-4"
          onClick={() => setActiveTeamId(null)}
        >
          <Card
            className="my-auto w-full max-w-3xl p-5 shadow-xl sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold text-navy">{activeTeam.name}</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {activeTeam.domain} · {activeTeam.members.length}/{activeTeam.size} members
                </p>
              </div>
              <div className="flex gap-2">
                
                <StatusBadge status={activeTeam.status} />
              </div>
            </div>

            <p className="mt-4 text-sm leading-6 text-slate-700">{activeTeam.description}</p>
            <div className="mt-4 rounded-lg bg-slate-50 p-3 text-sm">
              <b className="text-navy">Supervisor:</b>{' '}
              <span className="text-slate-600">{activeTeam.supervisor?.name || 'Not assigned'}</span>
            </div>

            <h3 className="mt-5 font-bold text-navy">Team Members</h3>
            <div className="mt-3 space-y-2">
              {activeTeam.members.map((member) => (
                <div key={member.id} className="flex flex-wrap items-center gap-3 rounded-lg border p-3">
                  <Avatar name={member.name} size="sm" />
                  <div className="min-w-40 flex-1">
                    <div className="text-sm font-semibold text-navy">{member.name}</div>
                    <div className="text-xs text-slate-500">
                      {member.universityId || 'University ID not provided'} · {member.major} · {member.role}
                    </div>
                  </div>
                  <Button
                    kind="outline"
                    size="sm"
                    onClick={() => setProfileStudent({ ...member, teamStatus: activeTeam.name })}
                  >
                    View Profile
                  </Button>
                </div>
              ))}
            </div>

            <div className="mt-5 flex justify-end border-t pt-4">
              <Button kind="outline" onClick={() => setActiveTeamId(null)}>Close</Button>
            </div>
          </Card>
        </div>
      )}

      {activeTeam && editing && draft && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-navy/60 p-4"
          onClick={() => {
            setEditing(false);
            setActiveTeamId(null);
          }}
        >
          <Card
            className="my-auto w-full max-w-2xl space-y-4 p-5 shadow-xl sm:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            <div>
              <h2 className="text-xl font-extrabold text-navy">Edit Team</h2>
              <p className="mt-1 text-sm text-slate-500">
                Changes apply to the shared team record.
              </p>
            </div>
            <Field label="Team Name">
              <Input
                value={draft.name}
                onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
              />
            </Field>
            <Field label="Project Domain">
              <Input
                value={draft.domain}
                onChange={(event) => setDraft((current) => ({ ...current, domain: event.target.value }))}
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Maximum Team Size">
                <Select
                  value={draft.size}
                  onChange={(event) => setDraft((current) => ({ ...current, size: Number(event.target.value) }))}
                >
                  {[2, 3, 4, 5, 6]
                    .filter((size) => size >= draft.members.length)
                    .map((size) => <option key={size} value={size}>{size} members</option>)}
                </Select>
              </Field>
              <Field label="Visibility">
                <Select
                  value={draft.visibility}
                  onChange={(event) => setDraft((current) => ({ ...current, visibility: event.target.value }))}
                >
                  <option>Public</option>
                  <option>Private</option>
                  <option>Invite Only</option>
                </Select>
              </Field>
              <Field label="Status">
                <Select
                  value={draft.status}
                  onChange={(event) => setDraft((current) => ({ ...current, status: event.target.value }))}
                >
                  <option>Recruiting Members</option>
                  <option>Not Recruiting</option>
                  <option>Full</option>
                </Select>
              </Field>
            </div>
            <Field label="Description">
              <Textarea
                rows="4"
                value={draft.description}
                onChange={(event) => setDraft((current) => ({ ...current, description: event.target.value }))}
              />
            </Field>
            <div className="flex justify-end gap-2 border-t pt-4">
              <Button
                kind="outline"
                onClick={() => {
                  setEditing(false);
                  setActiveTeamId(null);
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  onUpdateTeam?.(activeTeam.id, draft);
                  setEditing(false);
                  setActiveTeamId(null);
                }}
              >
                Save Team
              </Button>
            </div>
          </Card>
        </div>
      )}

      {profileStudent && (
        <StudentProfileModal
          student={profileStudent}
          teamStatus={profileStudent.teamStatus}
          onClose={() => setProfileStudent(null)}
        />
      )}
    </div>
  );
}
