import React, { useState } from 'react';
import { Button, Card, StatusBadge } from '../components/ui/index.jsx';
import SupervisorEvaluationModal from '../components/shared/SupervisorEvaluationModal.jsx';

export default function SupervisorEvaluations({
  teams = [],
  onSubmitEvaluation,
}) {
  const [filter, setFilter] = useState('all');
  const [activeTeamId, setActiveTeamId] = useState(null);
  const pendingCount = teams.filter((team) => team.status === 'Pending').length;
  const submittedCount = teams.filter((team) => team.status === 'Submitted').length;
  const activeTeam = teams.find((team) => team.id === activeTeamId);
  const visibleTeams = filter === 'all'
    ? teams
    : teams.filter((team) => team.status === filter);

  const filters = [
    { key: 'all', label: `All (${teams.length})` },
    { key: 'Pending', label: `Pending (${pendingCount})` },
    { key: 'Submitted', label: `Submitted (${submittedCount})` },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">Evaluation Teams</h1>
          <p className="mt-1 text-sm text-slate-500">
            Evaluate each student on assigned teams using the department rubric (scored out of 60).
          </p>
        </div>

        <div className="inline-flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1">
          {filters.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                filter === key
                  ? 'bg-navy text-white'
                  : 'text-slate-500 hover:text-navy'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="gm-table">
            <thead>
              <tr className="border-b bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3.5">Team</th>
                <th className="px-5 py-3.5">Project Title</th>
                <th className="px-5 py-3.5">Primary Supervisor</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Team Average (/ 60)</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="text-sm">
              {visibleTeams.map((team) => {
                const isSubmitted = team.status === 'Submitted';
                return (
                  <tr key={team.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4">
                      <div className="font-bold text-navy">{team.teamName}</div>
                      <div className="text-xs text-slate-500">{team.id}</div>
                    </td>
                    <td className="max-w-xs px-5 py-4 font-medium text-slate-700">
                      {team.projectTitle}
                    </td>
                    <td className="px-5 py-4 text-xs font-medium text-slate-600">
                      {team.primarySupervisor}
                    </td>
                    <td className="px-5 py-4">
                      <StatusBadge status={team.status} />
                    </td>
                    <td className="px-5 py-4 font-extrabold text-navy">
                      {isSubmitted ? (
                        <>{Number(team.score).toFixed(1)} <span className="text-xs font-semibold text-slate-500">/ 60</span></>
                      ) : (
                        <span className="text-xs font-medium text-slate-400">— / 60</span>
                      )}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Button
                        kind={isSubmitted ? 'outline' : 'primary'}
                        onClick={() => setActiveTeamId(team.id)}
                      >
                        {isSubmitted ? 'View Submission' : 'Evaluate Project'}
                      </Button>
                    </td>
                  </tr>
                );
              })}
              {visibleTeams.length === 0 && (
                <tr>
                  <td colSpan="6" className="px-5 py-10 text-center text-sm text-slate-500">
                    No evaluation teams match this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {activeTeam && (
        <SupervisorEvaluationModal
          team={activeTeam}
          onClose={() => setActiveTeamId(null)}
          onSubmit={(evaluation) =>
            onSubmitEvaluation?.(activeTeam.id, evaluation)
          }
        />
      )}
    </div>
  );
}
