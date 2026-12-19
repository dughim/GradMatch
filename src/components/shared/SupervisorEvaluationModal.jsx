import React, { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { Button, Card, Field, IconButton, Input, Pill, StatusBadge, Textarea } from '../ui/index.jsx';

const rubricCriteria = [
  { key: 'a1', label: 'A1. Individual Contribution to Project Development', max: 18, clo: 'CLO1' },
  { key: 'a2', label: 'A2. Project Management and Planning', max: 15, clo: 'CLO4' },
  { key: 'a3', label: 'A3. Problem Solving and Design Development', max: 12, clo: 'CLO1' },
  { key: 'a4', label: 'A4. Team Collaboration and Task Allocation', max: 9, clo: 'CLO4' },
  { key: 'a5', label: 'A5. Attendance and Supervisor Interaction', max: 6, clo: 'CLO4' },
];

const emptyRubric = () => Object.fromEntries(rubricCriteria.map(({ key }) => [key, '']));

export default function SupervisorEvaluationModal({ team, onClose, onSubmit }) {
  const members = team.memberRecords || [];
  const [studentRubrics, setStudentRubrics] = useState(() => Object.fromEntries(
    members.map((member) => [member.id, { ...emptyRubric(), ...(team.studentRubrics?.[member.id] || {}) }]),
  ));
  const [feedback, setFeedback] = useState(team.feedback || '');
  const [validationError, setValidationError] = useState('');
  const isSubmitted = team.status === 'Submitted';

  const scoreFor = (rubric) => {
    if (rubricCriteria.some(({ key }) => rubric?.[key] === '' || rubric?.[key] === undefined || rubric?.[key] === null)) return null;
    return rubricCriteria.reduce((sum, { key, max }) => {
      const value = Number(rubric[key]);
      return sum + (Number.isFinite(value) && value >= 0 && value <= max ? value : 0);
    }, 0);
  };
  const studentScores = useMemo(() => Object.fromEntries(members.map((member) => [
    member.id,
    team.studentScores?.[member.id] ?? scoreFor(studentRubrics[member.id]),
  ])), [members, studentRubrics, team.studentScores]);
  const validScores = Object.values(studentScores).filter((score) =>
    score !== null && score !== undefined && Number.isFinite(Number(score)));
  const average = validScores.length ? validScores.reduce((sum, score) => sum + Number(score), 0) / members.length : null;

  useEffect(() => {
    const handleKeyDown = (event) => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const updateScore = (studentId, key, value) => {
    setValidationError('');
    setStudentRubrics((current) => ({
      ...current,
      [studentId]: { ...current[studentId], [key]: value },
    }));
  };

  const handleSubmit = () => {
    for (const member of members) {
      for (const { key, label, max } of rubricCriteria) {
        const raw = studentRubrics[member.id]?.[key];
        const score = Number(raw);
        if (raw === '' || raw === undefined || !Number.isFinite(score) || score < 0 || score > max) {
          setValidationError(`${member.name}: enter a valid ${label} score from 0 to ${max}.`);
          return;
        }
      }
    }
    const completedScores = Object.fromEntries(members.map((member) => [
      member.id,
      rubricCriteria.reduce((sum, { key }) => sum + Number(studentRubrics[member.id][key]), 0),
    ]));
    onSubmit?.({
      studentScores: completedScores,
      studentRubrics: Object.fromEntries(members.map((member) => [member.id, { ...studentRubrics[member.id] }])),
      score: Object.values(completedScores).reduce((sum, score) => sum + score, 0) / members.length,
      feedback: feedback.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="supervisor-evaluation-title" className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
        <div className="flex items-center justify-between gap-4 bg-navy px-6 py-4 text-white">
          <div>
            <div className="flex flex-wrap items-center gap-2"><StatusBadge status={team.status} /><span className="text-xs font-medium text-blue-100">{team.id} · {team.teamName}</span></div>
            <h2 id="supervisor-evaluation-title" className="mt-1 text-lg font-bold">{team.projectTitle}</h2>
          </div>
          <IconButton label="Close evaluation" onClick={onClose} className="!bg-transparent text-blue-100 hover:!bg-white/10 hover:text-white"><X size={20} /></IconButton>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          <Card className="space-y-2 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2"><h3 className="text-xs font-bold uppercase tracking-wider text-blue-700">Evaluation Team Details</h3><span className="text-xs text-slate-500">Assigned supervisor: {team.primarySupervisor}</span></div>
            <p className="text-sm leading-6 text-slate-700">{team.abstract}</p>
            <p className="text-xs text-slate-600"><span className="font-semibold text-navy">Team Members:</span> {team.members.join(' · ')}</p>
          </Card>

          {team.legacyTeamEvaluation && <Card className="border-amber-200 bg-amber-50/50 p-4">
            <h3 className="text-sm font-bold text-navy">Previous team-level evaluation</h3>
            <p className="mt-1 text-xs text-slate-600">{team.legacyTeamEvaluation.score} / {team.legacyTeamEvaluation.maximum} · {team.legacyTeamEvaluation.feedback}</p>
            <p className="mt-1 text-[11px] text-slate-500">Retained from the earlier rubric for review; it is separate from the individual 60-point scores.</p>
          </Card>}

          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h3 className="text-sm font-bold uppercase tracking-wider text-navy">Individual Assessment · Out of 60</h3><Pill tone="blue">Team average: {average === null ? '—' : average.toFixed(1)} / 60</Pill></div>
            <div className="space-y-4">
              {members.map((member) => (
                <Card key={member.id} className="space-y-3 p-3">
                  <div className="flex items-center justify-between gap-3"><b className="text-navy">{member.name}</b><Pill tone="blue">{studentScores[member.id] === null || studentScores[member.id] === undefined ? 'Incomplete' : `${studentScores[member.id]} / 60`}</Pill></div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {rubricCriteria.map(({ key, label, max, clo }) => (
                      <Field key={key} label={`${label} · /${max} · ${clo}`}>
                        <Input type="number" min="0" max={max} step="0.5" value={studentRubrics[member.id]?.[key] ?? ''} disabled={isSubmitted} onChange={(event) => updateScore(member.id, key, event.target.value)} />
                      </Field>
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          </section>

          <Field label="Supervisor Feedback & Recommendations"><Textarea rows="3" value={feedback} disabled={isSubmitted} onChange={(event) => setFeedback(event.target.value)} placeholder="Enter constructive feedback and recommendations..." className="disabled:bg-slate-50" /></Field>
          {validationError && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{validationError}</p>}
          {isSubmitted && <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs font-semibold text-green-800">Individual evaluation submitted and recorded (out of 60).</div>}
        </div>

        <div className="flex items-center justify-end gap-3 border-t bg-slate-50 px-5 py-4 sm:px-6">
          <Button kind="outline" onClick={onClose}>{isSubmitted ? 'Close' : 'Cancel'}</Button>
          {!isSubmitted && <Button onClick={handleSubmit}>Submit Evaluation</Button>}
        </div>
      </div>
    </div>
  );
}
