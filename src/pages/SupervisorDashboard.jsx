import React from 'react';
import { ClipboardCheck, UsersRound } from 'lucide-react';
import { Card, CardButton, MetricCard, Pill } from '../components/ui/index.jsx';
import SupervisorOperations from '../components/shared/SupervisorOperations.jsx';

const maxSupervisedTeams = 4;

export default function SupervisorDashboard({
  setPage,
  supervisedTeams = [],
  evaluationTeams = [],
  profile,
  allTeams = [],
  people = [],
  enhancements = {},
  submissions = [],
  onSaveWorkload,
  onSubmitRecommendation,
  onSaveMeeting,
  onSaveCommitteeScore,
}) {
  const pendingCount = evaluationTeams.filter(
    (team) => team.status === 'Pending',
  ).length;
  const completedCount = evaluationTeams.filter(
    (team) => team.status === 'Submitted',
  ).length;

  const metrics = [
    {
      label: 'Assigned Supervised Teams',
      value: supervisedTeams.length,
      detail: `Max workload: ${maxSupervisedTeams} teams`,
      detailTone: 'text-blue-700',
    },
    {
      label: 'Assigned Evaluation Teams',
      value: evaluationTeams.length,
      detail: 'Committee assignments',
      detailTone: 'text-slate-500',
    },
    {
      label: 'Pending Evaluations',
      value: pendingCount,
      detail: 'Awaiting individual assessment (/ 60)',
      detailTone: 'text-amber-700',
    },
    {
      label: 'Completed Evaluations',
      value: completedCount,
      detail: 'Submitted and locked',
      detailTone: 'text-green-700',
    },
  ];

  const workspaces = [
    {
      title: 'My Teams',
      description:
        'View assigned teams, review their members, and read project descriptions.',
      destination: 'My Teams',
      detail: `${supervisedTeams.length} supervised teams`,
      Icon: UsersRound,
    },
    {
      title: 'Evaluation Teams',
      description:
        'Review assigned project groups and submit individual evaluations scored out of 60.',
      destination: 'Evaluations',
      detail: `${pendingCount} evaluations pending`,
      Icon: ClipboardCheck,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">
            Supervisor Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your supervised graduation teams and assigned project evaluations.
          </p>
        </div>
        <Pill tone="blue">
          {profile?.name || 'Supervisor'} · {supervisedTeams.length} / {maxSupervisedTeams} Workload
        </Pill>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <MetricCard
            key={metric.label}
            label={metric.label}
            value={metric.value}
            detail={metric.detail}
            detailClassName={metric.detailTone}
          />
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {workspaces.map(({ title, description, destination, detail, Icon }) => (
          <CardButton
            key={destination}
            onClick={() => setPage(destination)}
            className="h-full"
          >
              <div className="flex items-center justify-between gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-gold">
                  <Icon size={24} />
                </span>
                <Pill tone={destination === 'My Teams' ? 'blue' : 'amber'}>
                  {detail}
                </Pill>
              </div>
              <h2 className="mt-4 text-lg font-bold text-navy">{title}</h2>
              <p className="mt-1.5 text-sm leading-6 text-slate-500">
                {description}
              </p>
              <div className="mt-5 border-t border-slate-100 pt-4 text-xs font-semibold text-blue-700">
                Open workspace →
              </div>
          </CardButton>
        ))}
      </div>

      <SupervisorOperations
        profile={profile}
        people={people}
        supervisedTeams={supervisedTeams}
        allTeams={allTeams}
        enhancements={enhancements}
        submissions={submissions}
        onSaveWorkload={onSaveWorkload}
        onSubmitRecommendation={onSubmitRecommendation}
        onSaveMeeting={onSaveMeeting}
        onSaveCommitteeScore={onSaveCommitteeScore}
      />
    </div>
  );
}
