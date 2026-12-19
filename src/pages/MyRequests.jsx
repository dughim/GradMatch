import React, { useMemo, useState } from 'react';
import { Avatar, Button, Card, Field, Pill, Select, StatusBadge } from '../components/ui/index.jsx';

export default function MyRequests({
  requests = [],
  people = [],
  teams = [],
  teamRequests = [],
  currentStudentId,
  onDecideTeamRequest,
}) {
  const [direction, setDirection] = useState('Outgoing');
  const [kind, setKind] = useState('All');
  const visibleTeamRequests = useMemo(() => teamRequests.filter((request) => {
    if (!request || typeof request !== 'object') return direction === 'Outgoing' && kind !== 'Member';
    const team = teams.find((item) => item.id === request.teamId);
    const isLeader = team?.members.some((member) => member.id === currentStudentId && member.role === 'Team Leader');
    const isIncoming = (request.type === 'Invitation' && request.studentId === currentStudentId)
      || (request.type !== 'Invitation' && isLeader);
    const matchesDirection = direction === 'Incoming' ? isIncoming : !isIncoming;
    const matchesKind = kind === 'All' || kind === 'Team';
    return matchesDirection && matchesKind;
  }), [teamRequests, teams, currentStudentId, direction, kind]);
  const visibleMatchRequests = direction === 'Outgoing' && (kind === 'All' || kind === 'Member') ? requests : [];

  const getRequestTeam = (request) => teams.find((team) => team.id === request?.teamId);
  const getStudent = (studentId) => people.find((person) => person.id === studentId);
  const isIncomingRequest = (request) => {
    if (!request || typeof request !== 'object') return false;
    const team = getRequestTeam(request);
    return (request.type === 'Invitation' && request.studentId === currentStudentId)
      || (request.type !== 'Invitation' && team?.members.some((member) => member.id === currentStudentId && member.role === 'Team Leader'));
  };

  return (
    <div>
      <div>
        <h1 className="text-2xl font-extrabold text-navy">My Requests</h1>
        <p className="mt-1 text-sm text-slate-500">Track member matches, team invitations, and requests to join a team.</p>
      </div>

      <Card className="mt-5 grid gap-3 p-4 sm:grid-cols-2">
        <Field label="Request direction">
          <Select value={direction} onChange={(event) => setDirection(event.target.value)}>
            <option>Incoming</option><option>Outgoing</option>
          </Select>
        </Field>
        <Field label="Request type">
          <Select value={kind} onChange={(event) => setKind(event.target.value)}>
            <option>All</option><option value="Member">Member</option><option value="Team">Team</option>
          </Select>
        </Field>
      </Card>

      <div className="mt-4 space-y-3">
        {visibleMatchRequests.map((personId) => {
          const person = getStudent(personId);
          return <Card key={`match-${personId}`} className="flex items-center justify-between gap-3 p-4">
            <div className="flex items-center gap-3"><Avatar name={person?.name || 'Student'} /><div><b className="text-sm text-navy">{person?.name || 'Student'}</b><p className="text-xs text-slate-500">Student match request</p></div></div>
            <StatusBadge status="Pending" />
          </Card>;
        })}

        {visibleTeamRequests.map((request) => {
          if (typeof request === 'string') {
            const team = teams.find((item) => item.id === request);
            return <Card key={`legacy-${request}`} className="flex items-center justify-between gap-3 p-4"><div><b className="text-sm text-navy">{team?.name || 'Team'}</b><p className="text-xs text-slate-500">Team request</p></div><StatusBadge status="Pending" /></Card>;
          }
          const team = getRequestTeam(request);
          const student = getStudent(request.studentId);
          const incoming = isIncomingRequest(request);
          const title = request.type === 'Invitation'
            ? incoming ? `Invitation to ${team?.name || 'a team'}` : `Invitation sent to ${student?.name || 'student'}`
            : incoming ? `${student?.name || 'Student'} requested to join ${team?.name || 'your team'}` : `Request to join ${team?.name || 'team'}`;
          const canAcceptOrReject = request.status === 'Pending'
            && ((request.type === 'Invitation' && incoming)
              || (request.type !== 'Invitation' && incoming));
          return <Card key={request.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="min-w-0"><b className="text-sm text-navy">{title}</b><p className="mt-1 text-xs text-slate-500">{request.type} · {request.createdAt ? new Date(request.createdAt).toLocaleDateString() : 'Date not recorded'}</p></div>
            <div className="flex items-center gap-2"><StatusBadge status={request.status} />
              {canAcceptOrReject && <>
                <Button size="sm" onClick={() => onDecideTeamRequest?.(request.id, 'Accepted')}>{request.type === 'Invitation' ? 'Accept' : 'Approve'}</Button>
                <Button size="sm" kind="outline" onClick={() => onDecideTeamRequest?.(request.id, 'Rejected')}>{request.type === 'Invitation' ? 'Decline' : 'Reject'}</Button>
              </>}
            </div>
          </Card>;
        })}

        {!visibleMatchRequests.length && !visibleTeamRequests.length && <Card className="p-8 text-center">
          <Pill tone="gray">No requests</Pill>
          <p className="mt-2 text-sm text-slate-500">There are no {direction.toLowerCase()} requests in this category.</p>
        </Card>}
      </div>
    </div>
  );
}
