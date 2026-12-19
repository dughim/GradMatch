import React from 'react';
import { Card, MetricCard, Pill } from '../components/ui/index.jsx';
import PlaceholderView from '../components/shared/PlaceholderView.jsx';

function BarList({ title, rows, emptyLabel = 'No data available.' }) {
  const maximum = Math.max(...rows.map(([, value]) => value), 1);

  return (
    <Card className="p-5">
      <h2 className="font-bold text-navy">{title}</h2>
      {rows.length ? (
        <div className="mt-4 space-y-4">
          {rows.map(([label, value]) => (
            <div key={label}>
              <div className="mb-1 flex items-center justify-between gap-3 text-xs">
                <span className="font-medium text-slate-600">{label}</span>
                <b className="text-navy">{value}</b>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-navy"
                  style={{ width: `${(value / maximum) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="mt-4 text-sm text-slate-500">{emptyLabel}</p>
      )}
    </Card>
  );
}

export default function Analytics({
  role,
  people = [],
  teams = [],
  supervisors = [],
  evaluations = [],
}) {
  if (role !== 'Admin') {
    return <PlaceholderView page="Analytics" role={role} />;
  }

  const academicYears = [...new Set(people.map((person) => person.year).filter(Boolean))].sort();
  const yearRows = academicYears.map((year) => [
    year,
    people.filter((person) => person.year === year).length,
  ]);
  const studentsWithTeams = new Set(
    teams.flatMap((team) => team.members.map((member) => member.id)),
  ).size;
  const domainRows = [...new Set(teams.map((team) => team.domain).filter(Boolean))].map((domain) => [
    domain,
    teams.filter((team) => team.domain === domain).length,
  ]);
  const supervisorRows = supervisors.map((supervisor) => [
    supervisor.name,
    teams.filter((team) => (team.supervisorIds || (team.supervisorId ? [team.supervisorId] : [])).includes(supervisor.id)).length,
  ]);
  const totalCapacity = teams.reduce((total, team) => total + Number(team.size || 0), 0);
  const currentMembership = teams.reduce((total, team) => total + team.members.length, 0);
  const recruiting = teams.filter((team) =>
    team.status === 'Recruiting Members' && team.members.length < team.size,
  ).length;
  const pendingEvaluations = evaluations.filter(
    (evaluation) => evaluation.status === 'Pending',
  ).length;
  const submittedEvaluations = evaluations.filter(
    (evaluation) => evaluation.status === 'Submitted',
  ).length;

  const summaryMetrics = [
    ['Students with teams', `${studentsWithTeams} / ${people.length}`],
    ['Students without teams', people.length - studentsWithTeams],
    ['Team formation', `${currentMembership} / ${totalCapacity} seats`],
    ['Teams recruiting', recruiting],
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">Department Analytics</h1>
          <p className="mt-1 text-sm text-slate-500">
            Reports calculated from current student, supervisor, team, and evaluation records.
          </p>
        </div>
        <Pill tone="blue">Live Demo Data</Pill>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {summaryMetrics.map(([label, value]) => (
          <MetricCard key={label} label={label} value={value} />
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <BarList title="Students by Academic Year" rows={yearRows} />
        <BarList
          title="Students With and Without Teams"
          rows={[
            ['With team', studentsWithTeams],
            ['Individual', people.length - studentsWithTeams],
          ]}
        />
        <BarList title="Teams by Project Domain" rows={domainRows} />
        <BarList title="Supervisor Workload (Assigned Teams)" rows={supervisorRows} />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-bold text-navy">Team Formation Progress</h2>
          <div className="mt-4 space-y-4">
            {teams.map((team) => (
              <div key={team.id}>
                <div className="mb-1 flex justify-between gap-3 text-xs">
                  <span className="font-semibold text-slate-700">{team.name}</span>
                  <span className="text-slate-500">{team.members.length}/{team.size}</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100">
                  <div
                    className="h-2 rounded-full bg-gold"
                    style={{ width: `${Math.min(team.members.length / Math.max(team.size, 1), 1) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="font-bold text-navy">Evaluation Progress</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            <Pill tone="amber">{pendingEvaluations} Pending</Pill>
            <Pill tone="green">{submittedEvaluations} Submitted</Pill>
            <Pill tone="blue">{evaluations.length} Total</Pill>
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-600">
            Evaluation counts are read from the shared Supervisor evaluation assignments.
          </p>
        </Card>
      </div>
    </div>
  );
}
