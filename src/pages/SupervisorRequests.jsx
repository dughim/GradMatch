import React, { useMemo, useState } from 'react';
import { Check, ClipboardList, Search, X } from 'lucide-react';
import { Avatar, Button, Card, Input, Pill, Select, StatusBadge } from '../components/ui/index.jsx';

function SupervisorRequestCard({ request, team, supervisors, teams, onApprove, onReject }) {
  const [selectedSupervisorId, setSelectedSupervisorId] = useState(
    request.assignedSupervisorId || request.preferredSupervisorIds[0] || '',
  );
  const preferences = request.preferredSupervisorIds.map((id) => {
    const supervisor = supervisors.find((item) => item.id === id);
    const match = request.preferredMatches?.find((item) => item.supervisorId === id);
    const workload = teams.filter((item) => (item.supervisorIds || (item.supervisorId ? [item.supervisorId] : [])).includes(id)).length;
    return { id, supervisor, match, workload };
  });
  const assignedSupervisor = supervisors.find((item) => item.id === request.assignedSupervisorId);
  const canProcess = request.status === 'Pending' && !team?.supervisorId && !(team?.supervisorIds || []).length;

  return (
    <Card className="space-y-5 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-navy">{team?.name || 'Team record unavailable'}</h2>
          <p className="mt-1 text-sm text-slate-500">
            {team?.domain || 'Domain unavailable'} · Submitted {new Date(request.createdAt).toLocaleString()}
          </p>
        </div>
        <StatusBadge status={request.status} />
      </div>

      {team && (
        <div className="rounded-lg bg-slate-50 p-4">
          <p className="text-sm leading-6 text-slate-700">{team.description || 'No description provided.'}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {team.members.map((member) => (
              <span key={member.id} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700">
                <Avatar name={member.name} size="sm" />
                {member.name}{member.role === 'Team Leader' ? ' · Leader' : ''}
              </span>
            ))}
          </div>
        </div>
      )}

      <section>
        <h3 className="mb-3 text-sm font-bold text-navy">Ranked supervisor preferences</h3>
        <div className="grid gap-3 lg:grid-cols-3">
          {preferences.map(({ id, supervisor, match, workload }, index) => (
            <div key={`${id}-${index}`} className="rounded-lg border border-slate-200 p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">{['1st', '2nd', '3rd'][index]} Choice</p>
                  <p className="mt-1 text-sm font-semibold text-navy">{supervisor?.name || 'Supervisor unavailable'}</p>
                </div>
                <Pill tone="green">{match?.matchPercentage ?? '—'}% match</Pill>
              </div>
              <p className="mt-2 text-xs text-slate-600"><b>Position:</b> {supervisor?.academicPosition || 'Not provided'}</p>
              <p className="mt-1 text-xs text-slate-600"><b>Specialization:</b> {supervisor?.specialization || 'Not provided'}</p>
              <p className="mt-1 text-xs text-slate-600"><b>Research interests:</b> {supervisor?.researchInterests || supervisor?.interests || 'Not provided'}</p>
              <p className="mt-2 text-xs leading-5 text-slate-500">{match?.explanation || 'No match explanation was saved.'}</p>
              <p className="mt-2 text-xs font-semibold text-slate-600">Current workload: {workload} / 4 teams</p>
            </div>
          ))}
        </div>
      </section>

      {request.status === 'Pending' && (
        <div className="grid items-end gap-3 border-t border-slate-200 pt-4 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
          <label className="block space-y-1.5">
            <span className="gm-label">Final supervisor assignment</span>
            <Select
              value={selectedSupervisorId}
              disabled={!canProcess}
              onChange={(event) => setSelectedSupervisorId(event.target.value)}
            >
              {supervisors.map((supervisor) => {
                const workload = teams.filter((item) => (item.supervisorIds || (item.supervisorId ? [item.supervisorId] : [])).includes(supervisor.id)).length;
                return (
                  <option key={supervisor.id} value={supervisor.id}>
                    {supervisor.name} · {workload} assigned {workload === 1 ? 'team' : 'teams'}
                  </option>
                );
              })}
            </Select>
          </label>
          <Button disabled={!canProcess || !selectedSupervisorId} onClick={() => onApprove(request.id, selectedSupervisorId)}>
            <Check size={16} /> Approve & Assign
          </Button>
          <Button kind="outline" disabled={!canProcess} onClick={() => onReject(request.id)}>
            <X size={16} /> Reject
          </Button>
          {!canProcess && (
            <p className="text-xs text-amber-700 sm:col-span-3">
              This team already has an assignment. Review the team record before processing this request.
            </p>
          )}
        </div>
      )}

      {request.status === 'Assigned' && (
        <p className="border-t border-slate-200 pt-4 text-sm text-green-800">
          Final assignment: <b>{assignedSupervisor?.name || 'Supervisor record unavailable'}</b>
        </p>
      )}
      {request.status === 'Rejected' && request.adminNotes && (
        <p className="border-t border-slate-200 pt-4 text-sm text-slate-600">Admin note: {request.adminNotes}</p>
      )}
    </Card>
  );
}

export default function SupervisorRequests({
  requests = [],
  teams = [],
  supervisors = [],
  onApprove,
  onReject,
}) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All requests');
  const visibleRequests = useMemo(() => requests.filter((request) => {
    const team = teams.find((item) => item.id === request.teamId);
    const searchText = `${team?.name || ''} ${team?.domain || ''} ${team?.members.map((member) => member.name).join(' ') || ''}`.toLowerCase();
    return searchText.includes(query.toLowerCase())
      && (statusFilter === 'All requests' || request.status === statusFilter);
  }), [requests, teams, query, statusFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">Supervisor Requests</h1>
          <p className="mt-1 text-sm text-slate-500">
            Review team rankings and approve a final supervisor assignment.
          </p>
        </div>
        <Pill tone="blue">{requests.filter((request) => request.status === 'Pending').length} Pending</Pill>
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
        <Select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
          <option>All requests</option>
          <option>Pending</option>
          <option>Assigned</option>
          <option>Rejected</option>
        </Select>
      </Card>

      {visibleRequests.length ? (
        visibleRequests.map((request) => (
          <SupervisorRequestCard
            key={request.id}
            request={request}
            team={teams.find((item) => item.id === request.teamId)}
            supervisors={supervisors}
            teams={teams}
            onApprove={onApprove}
            onReject={onReject}
          />
        ))
      ) : (
        <Card className="p-8 text-center">
          <ClipboardList size={26} className="mx-auto text-slate-400" />
          <h2 className="mt-3 font-semibold text-navy">No supervisor requests found</h2>
          <p className="mt-1 text-sm text-slate-500">
            Requests submitted by complete, unassigned teams will appear here.
          </p>
        </Card>
      )}
    </div>
  );
}
