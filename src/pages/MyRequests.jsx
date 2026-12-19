
import React, { useMemo, useState } from 'react';

import {
  Avatar,
  Card,
  Field,
  Pill,
  StatusBadge,
  Select,
} from '../components/ui/index.jsx';

export default function MyRequests({
  requests = [],
  people = [],
  teams = [],
  teamRequests = [],
  currentStudentId,
  onDecideTeamRequest,
}) {
  // Filter States
  const [requestDirection, setRequestDirection] = useState('Outgoing');
  const [requestKind, setRequestKind] = useState('All');

  // Find student information by ID
  const getPersonById = (id) => {
    return people.find((person) => person.id === id);
  };

  // Find team information by ID
  const getTeamById = (id) => {
    return teams.find((team) => team.id === id);
  };

  // Filter outgoing member requests
  const outgoingMemberRequests = useMemo(() => {
    if (
      requestDirection !== 'Outgoing' ||
      (requestKind !== 'All' && requestKind !== 'Member')
    ) {
      return [];
    }

    return requests;
  }, [requests, requestDirection, requestKind]);

  // Filter outgoing team requests
  const outgoingTeamRequests = useMemo(() => {
    if (
      requestDirection !== 'Outgoing' ||
      (requestKind !== 'All' && requestKind !== 'Team')
    ) {
      return [];
    }

    return teamRequests.filter((item) => typeof item === 'string' || (item && item.studentId === currentStudentId));
  }, [teamRequests, requestDirection, requestKind]);

  // Determine whether outgoing requests exist
  const incomingTeamRequests = teamRequests.filter((request) => request && typeof request === 'object' && request.status === 'Pending' && ((request.type === 'Invitation' && request.studentId === currentStudentId) || (request.type !== 'Invitation' && teams.some(team => team.id === request.teamId && team.members?.some(member => member.id === currentStudentId && member.role === 'Team Leader')))));
  const hasOutgoingRequests = outgoingMemberRequests.length > 0 || outgoingTeamRequests.length > 0;

  return (
    <div>

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-navy">
          My Requests
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Track incoming and outgoing requests by team or member.
        </p>
      </div>

      {/* Request Filters */}
      <Card className="mt-5 grid gap-3 p-4 sm:grid-cols-2">

        {/* Request Direction */}
        <Field label="Request direction">
          <Select
            value={requestDirection}
            onChange={(event) =>
              setRequestDirection(event.target.value)
            }
          >
            <option value="Incoming">Incoming</option>
            <option value="Outgoing">Outgoing</option>
          </Select>
        </Field>

        {/* Request Type */}
        <Field label="Request type">
          <Select
            value={requestKind}
            onChange={(event) =>
              setRequestKind(event.target.value)
            }
          >
            <option value="All">All</option>
            <option value="Member">Member</option>
            <option value="Team">Team</option>
          </Select>
        </Field>

      </Card>

      {/* Requests List */}
      <div className="mt-4 space-y-3">

        {/* Outgoing Member Requests */}
        {outgoingMemberRequests.map((personId) => {
          const person = getPersonById(personId);

          return (
            <Card
              key={personId}
              className="flex items-center justify-between p-4"
            >

              <div className="flex items-center gap-3">

                <Avatar
                  name={person?.name || 'Student'}
                />

                <div>
                  <div className="text-sm font-bold text-navy">
                    {person?.name || 'Student'}
                  </div>

                  <div className="text-xs text-slate-500">
                    Member request
                  </div>
                </div>

              </div>

              <StatusBadge status="Pending" />

            </Card>
          );
        })}

        {/* Outgoing Team Requests */}
        {outgoingTeamRequests.map((request) => {
          const teamId = typeof request === 'string' ? request : request.teamId;
          const team = getTeamById(teamId);

          return (
            <Card
              key={teamId}
              className="flex items-center justify-between p-4"
            >

              <div className="text-sm font-bold text-navy">
                {team?.name || 'New team'}
              </div>

              <StatusBadge status="Pending" />

            </Card>
          );
        })}

        {/* Incoming Requests Empty State */}
        {requestDirection === 'Incoming' && incomingTeamRequests.map(request => { const team = getTeamById(request.teamId); const invitation = request.type === 'Invitation'; return <Card key={request.id} className="flex flex-wrap items-center justify-between gap-3 p-4"><div><b>{invitation ? request.requesterName || 'Team leader' : request.studentName}</b><p className="text-xs text-slate-500">{invitation ? `Invited you to join ${team?.name || 'a team'}` : `Requested to join ${team?.name || 'your team'}`}</p></div><div className="flex gap-2"><button className="rounded-lg bg-navy px-3 py-2 text-xs font-bold text-white" onClick={()=>onDecideTeamRequest?.(request.id,'Approved')}>{invitation ? 'Accept' : 'Approve'}</button><button className="rounded-lg border px-3 py-2 text-xs font-bold" onClick={()=>onDecideTeamRequest?.(request.id,'Rejected')}>{invitation ? 'Decline' : 'Reject'}</button></div></Card>; })}
        {requestDirection === 'Incoming' && !incomingTeamRequests.length && <Card className="p-8 text-center text-sm text-slate-500">No incoming requests for your teams.</Card>}

        {/* Outgoing Requests Empty State */}
        {requestDirection === 'Outgoing' && !hasOutgoingRequests && (
          <Card className="p-8 text-center text-sm text-slate-500">
            No outgoing requests yet.
          </Card>
        )}

      </div>

    </div>
  );
}
