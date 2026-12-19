import React, { useMemo, useState } from 'react';
import { Search, UsersRound } from 'lucide-react';

import {
  Button,
  Card,
  Input,
  Pill,
  StatusBadge,
} from '../components/ui/index.jsx';
import { currentStudent } from '../data/demoData.js';

const visibilityOptions = ['All Teams', 'Public', 'Invite Only'];

export default function FindTeams({
  teams = [],
  onViewTeam,
  onJoinTeam,
  onRequestJoin,
  teamRequests = [],
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [visibilityFilter, setVisibilityFilter] = useState('All Teams');

  // Keep all teams available for details; visibility controls join actions.
  const visibleTeams = useMemo(() => {
    return teams.filter((team) => {
      const matchesSearch = team.name
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesVisibility =
        visibilityFilter === 'All Teams' || team.visibility === visibilityFilter;

      return matchesSearch && matchesVisibility;
    });
  }, [teams, searchQuery, visibilityFilter]);

  const handleJoin = (team) => {
    if (team.visibility !== 'Public' || team.joinMode === 'Request Only' || team.joinMode === 'Closed' || team.status !== 'Recruiting Members') return;
    onJoinTeam?.(team.id);
  };

  const handleRequest = (team) => {
    if (!(team.visibility === 'Invite Only' || team.joinMode === 'Request Only') || team.status !== 'Recruiting Members') return;
    onRequestJoin?.(team.id);
  };

  return (
    <div className="space-y-5">

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-navy">
          Find Teams
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Discover teams, explore their information, and find
          the right team for your graduation project.
        </p>
      </div>

      {/* Search and visibility filters */}
      <Card className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              className="absolute left-3 top-3 text-slate-400"
              size={15}
            />

            <Input
              className="pl-9"
              placeholder="Search teams by name..."
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
            />
          </div>

          <div
            role="group"
            aria-label="Filter teams by visibility"
            className="inline-flex w-fit max-w-full gap-1 rounded-lg bg-slate-100 p-1"
          >
            {visibilityOptions.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={visibilityFilter === option}
                onClick={() => setVisibilityFilter(option)}
                className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${
                  visibilityFilter === option
                    ? 'bg-navy text-white shadow-sm'
                    : 'text-slate-600 hover:bg-white hover:text-navy'
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Teams List */}
      <div className="space-y-3">

        {visibleTeams.map((team) => {
          const members = Array.isArray(team.members) ? team.members : [];
          const effectiveStatus = members.length >= team.size ? 'Full' : team.status;
          const isFull = effectiveStatus === 'Full';
          const isRecruiting = effectiveStatus === 'Recruiting Members';
          const hasJoined = members.some(
            (member) => member.id === currentStudent.id,
          );
          const belongsToAnotherTeam = teams.some((otherTeam) => otherTeam.id !== team.id
            && otherTeam.members?.some((member) => member.id === currentStudent.id));
          const hasRequested = teamRequests.some((request) =>
            typeof request === 'string'
              ? request === team.id
              : request?.teamId === team.id
                && request?.studentId === currentStudent.id
                && request?.status === 'Pending');
          const directJoin = team.visibility === 'Public' && !['Request Only', 'Closed'].includes(team.joinMode);
          const canRequest = team.visibility === 'Invite Only' || team.joinMode === 'Request Only';

          return (
            <Card
              key={team.id}
              className="flex flex-col gap-4 p-5 md:flex-row md:items-center"
            >

              {/* Team Icon */}
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-skysoft text-navy">
                <UsersRound size={27} />
              </div>

              {/* Team Information */}
              <div className="min-w-0 flex-1">

                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold text-navy">
                    {team.name}
                  </h3>

                  <StatusBadge status={effectiveStatus} />
                  <Pill tone="blue">
                    {team.visibility}
                  </Pill>
                </div>

                <p className="mt-1 text-xs text-slate-500">
                  {team.domain} · {members.length}/{team.size} Members
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Supervisor: {team.assignedSupervisors?.length ? team.assignedSupervisors.map((supervisor) => supervisor.name).join(', ') : team.supervisor?.name || 'Not assigned'}
                </p>

                <p className="mt-2 text-xs text-slate-600">
                  {team.description}
                </p>

                {/* Team Tags */}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(team.tags || []).map((tag) => (
                    <Pill key={tag}>
                      {tag}
                    </Pill>
                  ))}
                </div>

              </div>

              {/* Actions */}
              <div className="flex shrink-0 flex-wrap gap-2">

                <Button
                  kind="outline"
                  onClick={() => onViewTeam?.(team.id)}
                >
                  View Team
                </Button>

                {directJoin && (
                  <Button
                    disabled={!isRecruiting || hasJoined || belongsToAnotherTeam}
                    onClick={() => handleJoin(team)}
                  >
                    {hasJoined ? 'Joined' : 'Join Team'}
                  </Button>
                )}

                {canRequest && isRecruiting && (
                  <Button
                    disabled={isFull || hasRequested || hasJoined || belongsToAnotherTeam}
                    onClick={() => handleRequest(team)}
                  >
                    {hasRequested ? 'Request Sent' : 'Request to Join'}
                  </Button>
                )}

              </div>

            </Card>
          );
        })}

        {/* Empty State */}
        {visibleTeams.length === 0 && (
          <Card className="p-10 text-center">
            <UsersRound
              size={32}
              className="mx-auto mb-3 text-slate-400"
            />

            <h3 className="font-bold text-navy">
              No Teams Found
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Try changing the visibility filter or searching with a different team name.
            </p>
          </Card>
        )}

      </div>
    </div>
  );
}
