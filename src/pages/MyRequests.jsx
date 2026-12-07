
import React, { useMemo, useState } from 'react';

import {
  Avatar,
  Card,
  Field,
  Pill,
  Select,
} from '../components/ui/index.jsx';

export default function MyRequests({
  requests = [],
  people = [],
  teams = [],
  teamRequests = [],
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

    return teamRequests;
  }, [teamRequests, requestDirection, requestKind]);

  // Determine whether outgoing requests exist
  const hasOutgoingRequests =
    outgoingMemberRequests.length > 0 ||
    outgoingTeamRequests.length > 0;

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

              <Pill tone="amber">
                Pending
              </Pill>

            </Card>
          );
        })}

        {/* Outgoing Team Requests */}
        {outgoingTeamRequests.map((teamId) => {
          const team = getTeamById(teamId);

          return (
            <Card
              key={teamId}
              className="flex items-center justify-between p-4"
            >

              <div className="text-sm font-bold text-navy">
                {team?.name || 'New team'}
              </div>

              <Pill tone="amber">
                Team request pending
              </Pill>

            </Card>
          );
        })}

        {/* Incoming Requests Empty State */}
        {requestDirection === 'Incoming' && (
          <Card className="p-8 text-center text-sm text-slate-500">
            No incoming requests in this demo.
          </Card>
        )}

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
