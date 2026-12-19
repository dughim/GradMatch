import React, { useMemo, useState } from 'react';
import { BadgeCheck, ClipboardList, UserRoundSearch } from 'lucide-react';
import { Button, Card, Field, Pill, Select, StatusBadge } from '../ui/index.jsx';
import { rankSupervisorsForTeam } from '../../data/supervisorMatching.js';

const rankingLabels = ['1st Choice', '2nd Choice', '3rd Choice'];

export default function SupervisorRequestPanel({
  team,
  supervisors,
  teams,
  currentStudentId,
  request,
  onSubmit,
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [preferences, setPreferences] = useState(['', '', '']);
  const ranked = useMemo(
    () => rankSupervisorsForTeam(team, supervisors, teams),
    [team, supervisors, teams],
  );
  const currentMember = team.members.find((member) => member.id === currentStudentId);
  const isLeader = currentMember?.role === 'Team Leader';
  const isComplete = team.size > 0 && team.members.length === Number(team.size);
  const latestRequest = request;

  const updatePreference = (index, value) => {
    setPreferences((current) => current.map((item, position) =>
      position === index ? value : item,
    ));
  };

  const submit = () => {
    const preferredSupervisorIds = preferences.filter(Boolean);
    if (!isLeader || preferredSupervisorIds.length === 0) return;
    onSubmit(preferredSupervisorIds);
    setIsOpen(false);
    setPreferences(['', '', '']);
  };

  return (
    <Card className="mt-5 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-skysoft text-navy">
            <UserRoundSearch size={19} />
          </span>
          <div>
            <h2 className="font-bold text-navy">Supervisor Assignment</h2>
            <p className="mt-1 text-sm text-slate-500">
              {team.supervisor
                ? `Assigned to ${(team.assignedSupervisors?.length ? team.assignedSupervisors : [team.supervisor]).map((supervisor) => supervisor.name).join(', ')}.`
                : isComplete
                  ? 'Review ranked supervisor matches for your completed team.'
                  : `Complete all ${team.size} team places to request a supervisor.`}
            </p>
          </div>
        </div>
        {latestRequest && <StatusBadge status={latestRequest.status} />}
      </div>

      {team.supervisor && (
        <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-navy">
            <BadgeCheck size={17} className="text-green-700" />
            {(team.assignedSupervisors?.length ? team.assignedSupervisors : [team.supervisor]).map((supervisor) => supervisor.name).join(', ')}
          </div>
          <div className="mt-2 grid gap-2 text-xs text-slate-600 sm:grid-cols-2">
            <p><b>Academic position:</b> {team.supervisor.academicPosition || 'Not provided'}</p>
            <p><b>Specialization:</b> {team.supervisor.specialization || 'Not provided'}</p>
            <p className="sm:col-span-2"><b>Research interests:</b> {team.supervisor.researchInterests || team.supervisor.interests || 'Not provided'}</p>
          </div>
        </div>
      )}

      {latestRequest && (
        <div className="mt-4 rounded-lg border border-slate-200 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-navy">
            <ClipboardList size={16} />
            Latest supervisor request
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Submitted {new Date(latestRequest.createdAt).toLocaleDateString()}
          </p>
          <ol className="mt-3 flex flex-wrap gap-2">
            {latestRequest.preferredSupervisorIds.map((id, index) => {
              const supervisor = supervisors.find((item) => item.id === id);
              return (
                <li key={`${id}-${index}`}>
                  <Pill tone="blue">{rankingLabels[index]}: {supervisor?.name || 'Unavailable supervisor'}</Pill>
                </li>
              );
            })}
          </ol>
          {latestRequest.status === 'Rejected' && !team.supervisor && isLeader && (
            <p className="mt-3 text-xs text-slate-600">
              This request was rejected. You can submit a new ranked request below.
            </p>
          )}
        </div>
      )}

      {!team.supervisor && isComplete && latestRequest?.status === 'Pending' && (
        <p className="mt-4 text-sm text-slate-600">
          Your ranked request is pending Admin review. Team members can view the submitted preferences here.
        </p>
      )}

      {!team.supervisor && isComplete && latestRequest?.status !== 'Pending' && (
        <div className="mt-4">
          {isLeader ? (
            <Button kind={isOpen ? 'outline' : 'primary'} onClick={() => setIsOpen((open) => !open)}>
              {isOpen ? 'Close Supervisor Matches' : 'Find Best Supervisor'}
            </Button>
          ) : (
            <p className="text-sm text-slate-600">Only the Team Leader can submit or change supervisor preferences.</p>
          )}
        </div>
      )}

      {isOpen && isLeader && !team.supervisor && isComplete && latestRequest?.status !== 'Pending' && (
        <div className="mt-5 space-y-4 border-t border-slate-200 pt-5">
          <div>
            <h3 className="font-semibold text-navy">Rank up to three supervisors</h3>
            <p className="mt-1 text-xs text-slate-500">
              Scores use team project terms, combined member skills and interests, work-type overlap, and current workload.
            </p>
          </div>

          <div className="grid gap-3 lg:grid-cols-2">
            {ranked.map(({ supervisor, workload, matchPercentage, explanation }) => (
              <div key={supervisor.id} className="rounded-lg border border-slate-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-bold text-navy">{supervisor.name}</h4>
                    <p className="mt-1 text-xs text-slate-500">{supervisor.academicPosition || 'Academic position not provided'}</p>
                  </div>
                  <Pill tone="green">{matchPercentage}% match</Pill>
                </div>
                <p className="mt-3 text-xs text-slate-600"><b>Specialization:</b> {supervisor.specialization || 'Not provided'}</p>
                <p className="mt-1 text-xs text-slate-600"><b>Research interests:</b> {supervisor.researchInterests || supervisor.interests || 'Not provided'}</p>
                <p className="mt-2 text-xs leading-5 text-slate-600">{explanation}</p>
                <p className="mt-2 text-xs font-semibold text-slate-600">Current workload: {workload} {workload === 1 ? 'team' : 'teams'} / 4</p>
              </div>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {rankingLabels.map((label, index) => {
              const selectedElsewhere = preferences.filter((_, position) => position !== index);
              return (
                <Field key={label} label={label}>
                  <Select
                    value={preferences[index]}
                    onChange={(event) => updatePreference(index, event.target.value)}
                  >
                    <option value="">No preference</option>
                    {ranked.map(({ supervisor }) => (
                      <option
                        key={supervisor.id}
                        value={supervisor.id}
                        disabled={selectedElsewhere.includes(supervisor.id)}
                      >
                        {supervisor.name}
                      </option>
                    ))}
                  </Select>
                </Field>
              );
            })}
          </div>

          <div className="flex justify-end">
            <Button onClick={submit} disabled={!preferences.some(Boolean)}>
              Submit Supervisor Request
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
