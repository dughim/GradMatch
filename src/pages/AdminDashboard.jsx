import React from 'react';
import { Activity, ClipboardCheck, ClipboardList, Users, UsersRound } from 'lucide-react';
import { Button, Card, CardButton, MetricCard, Pill } from '../components/ui/index.jsx';
import AdminOperations from '../components/shared/AdminOperations.jsx';

export default function AdminDashboard({
  setPage,
  people = [],
  teams = [],
  supervisors = [],
  requests = [],
  teamRequests = [],
  supervisorRequests = [],
  evaluations = [],
  activityLog = [],
  enhancements = {},
  submissions = [],
  onEnhancementsChange,
  onSaveCommittee,
  onDecideRecommendation,
}) {
  const studentsWithTeams = new Set(
    teams.flatMap((team) => team.members.map((member) => member.id)),
  );
  const recruitingCount = teams.filter((team) =>
    team.members.length < team.size && team.status === 'Recruiting Members',
  ).length;
  const fullCount = teams.filter((team) =>
    team.status === 'Full' || team.members.length >= team.size,
  ).length;
  const waitingAssignment = teams.filter((team) => !team.supervisorId).length;
  const pendingRequests = requests.length + teamRequests.filter((request) => !request?.status || request.status === 'Pending').length
    + supervisorRequests.filter((request) => request.status === 'Pending').length;
  const pendingEvaluations = evaluations.filter(
    (evaluation) => evaluation.status === 'Pending',
  ).length;

  const metrics = [
    ['Registered Students', people.length, 'text-blue-700'],
    ['Supervisors', supervisors.length, 'text-blue-700'],
    ['Graduation Teams', teams.length, 'text-blue-700'],
    ['Students Without Teams', people.filter((person) => !studentsWithTeams.has(person.id)).length, 'text-amber-700'],
    ['Teams Recruiting', recruitingCount, 'text-green-700'],
    ['Teams Full', fullCount, 'text-slate-600'],
    ['Waiting for Supervisor', waitingAssignment, 'text-amber-700'],
    ['Pending Requests', pendingRequests, 'text-amber-700'],
    ['Pending Evaluations', pendingEvaluations, 'text-amber-700'],
  ];

  const currentActivity = activityLog.length ? activityLog : [
    { id: 'seed-1', message: `${teams.length} shared graduation team records are available.` },
    { id: 'seed-2', message: `${teams.filter((team) => team.supervisorId).length} team supervisor assignment(s) are active.` },
    { id: 'seed-3', message: `${pendingEvaluations} evaluation(s) are awaiting review.` },
  ];

  const quickLinks = [
    ['Manage Students', 'Students', Users],
    ['Manage Teams', 'Teams', UsersRound],
    ['Manage Supervisors', 'Supervisors', ClipboardCheck],
    ['Supervisor Requests', 'Supervisor Requests', ClipboardList],
    ['Department Reports', 'Analytics', Activity],
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor student participation, team formation, supervisor assignments, and evaluation progress.
          </p>
        </div>
        <Pill tone="blue">Department Overview</Pill>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map(([label, value, tone]) => (
          <MetricCard
            key={label}
            label={label}
            value={value}
            detail="From shared GradMatch data"
            detailClassName={tone}
          />
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="p-5 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold text-navy">Management Workspaces</h2>
            <span className="text-xs text-slate-500">Open a department workspace</span>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {quickLinks.map(([label, destination, Icon]) => (
              <CardButton
                key={destination}
                onClick={() => setPage(destination)}
                className="flex items-center gap-3 rounded-lg p-4 shadow-none hover:bg-slate-50"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy text-gold">
                  <Icon size={20} />
                </span>
                <span>
                  <span className="block text-sm font-bold text-navy">{label}</span>
                  <span className="mt-1 block text-xs text-slate-500">Open workspace →</span>
                </span>
              </CardButton>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2">
            <Activity size={17} className="text-gold" />
            <h2 className="font-bold text-navy">Recent System Activity</h2>
          </div>
          <div className="mt-4 space-y-3">
            {currentActivity.slice(0, 5).map((item) => (
              <div key={item.id} className="border-l-2 border-gold pl-3">
                <p className="text-xs leading-5 text-slate-700">{item.message}</p>
                {item.timestamp && (
                  <p className="mt-1 text-[10px] text-slate-400">
                    {new Date(item.timestamp).toLocaleString()}
                  </p>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h2 className="font-bold text-navy">Formation overview</h2>
          <p className="mt-1 text-xs text-slate-500">
            {studentsWithTeams.size} of {people.length} students belong to at least one team · {waitingAssignment} team(s) still need a supervisor.
          </p>
        </div>
        <Button kind="outline" onClick={() => setPage('Analytics')}>View Department Reports</Button>
      </Card>

      <AdminOperations
        teams={teams}
        supervisors={supervisors}
        enhancements={enhancements}
        submissions={submissions}
        onEnhancementsChange={onEnhancementsChange}
        onSaveCommittee={onSaveCommittee}
        onDecideRecommendation={onDecideRecommendation}
      />
    </div>
  );
}
