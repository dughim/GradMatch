import React, { useMemo, useState } from 'react';
import { Card, Pill } from '../components/ui/index.jsx';

const advisorCriteria = [
  ['a1', 'Individual Contribution to Project Development', 18],
  ['a2', 'Project Management and Planning', 15],
  ['a3', 'Problem Solving and Design Development', 12],
  ['a4', 'Team Collaboration and Task Allocation', 9],
  ['a5', 'Attendance and Supervisor Interaction', 6],
];

export default function Evaluations({
  role,
  teams = [],
  evaluationTeams = [],
  enhancements = {},
  currentStudentId,
}) {
  const [section, setSection] = useState('advisor');
  const myTeams = useMemo(() => teams.filter((team) =>
    team.members?.some((member) => member.id === currentStudentId)), [teams, currentStudentId]);
  if (role !== 'Student') return <Card className="p-6">Evaluation workspace is available from the relevant supervisor or administrator dashboard.</Card>;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">My Evaluation</h1>
        <p className="mt-1 text-sm text-slate-500">Review your individual supervisor and committee assessment results.</p>
      </div>

      <div className="inline-flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1">
        {[['advisor', 'Supervisor Evaluation'], ['committee', 'Committee Evaluation']].map(([key, label]) => (
          <button key={key} type="button" aria-pressed={section === key} onClick={() => setSection(key)} className={`rounded-lg px-3 py-2 text-xs font-bold ${section === key ? 'bg-navy text-white' : 'text-slate-500 hover:text-navy'}`}>{label}</button>
        ))}
      </div>

      {myTeams.map((team) => {
        const supervisors = team.assignedSupervisors?.length
          ? team.assignedSupervisors
          : team.supervisor ? [team.supervisor] : [];
        return <Card key={team.id} className="space-y-4 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold text-navy">{team.name}</h2><Pill tone="blue">{section === 'advisor' ? 'Supervisor · /60' : 'Committee · /40'}</Pill></div>
          {section === 'advisor' ? (
            supervisors.length ? supervisors.map((supervisor) => {
              const evaluation = evaluationTeams.find((item) => item.teamId === team.id && item.supervisorId === supervisor.id);
              const score = evaluation?.studentScores?.[currentStudentId];
              const rubric = evaluation?.studentRubrics?.[currentStudentId];
              return <div key={supervisor.id} className="space-y-3 rounded-lg border p-3">
                <div className="flex flex-wrap items-center justify-between gap-3"><div><b>{supervisor.name}</b><p className="text-xs text-slate-500">Individual student assessment · {evaluation?.status || 'Not started'}</p></div><b>{evaluation?.status === 'Submitted' && score !== undefined ? `${score} / 60` : evaluation?.status === 'Pending' ? 'Awaiting evaluation' : 'Not submitted'}</b></div>
                {evaluation?.legacyTeamEvaluation && <p className="text-xs text-slate-500">Previous team-level result retained: {evaluation.legacyTeamEvaluation.score} / {evaluation.legacyTeamEvaluation.maximum}.</p>}
                {rubric && <div className="grid gap-2 sm:grid-cols-2">{advisorCriteria.map(([key, label, maximum]) => <div key={key} className="flex justify-between gap-2 rounded bg-slate-50 p-2 text-xs"><span>{label}</span><b>{rubric[key] ?? '—'} / {maximum}</b></div>)}</div>}
                {evaluation?.status === 'Submitted' && evaluation.feedback && <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">{evaluation.feedback}</p>}
              </div>;
            }) : <p className="text-sm text-slate-500">No supervisor is assigned to this team.</p>
          ) : (() => {
            const committees = (enhancements.committees || []).filter((committee) => committee.teamIds?.includes(team.id));
            if (!committees.length) return <p className="text-sm text-slate-500">No committee evaluation has been scheduled.</p>;
            return committees.map((committee) => <div key={committee.id} className="space-y-3 rounded-lg border p-3">
              <div><b>{committee.name}</b><p className="text-xs text-slate-500">Discussion date: {committee.discussionDate || 'Not scheduled'}</p></div>
              {(committee.memberIds || []).map((supervisorId) => {
                const score = enhancements.committeeScores?.[`${committee.id}:${team.id}:${currentStudentId}:${supervisorId}`];
                const name = supervisors.find((supervisor) => supervisor.id === supervisorId)?.name || supervisorId;
                return <div key={supervisorId} className="flex items-center justify-between gap-3 border-t pt-2 text-sm"><span>{name}</span><b>{score === undefined ? 'Not submitted' : `${score} / 40`}</b></div>;
              })}
            </div>);
          })()}
        </Card>;
      })}
      {!myTeams.length && <Card className="p-6 text-sm text-slate-500">You are not currently assigned to a team.</Card>}
    </div>
  );
}
