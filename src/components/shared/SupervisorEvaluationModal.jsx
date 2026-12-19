import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Button, Card, Field, IconButton, Input, Pill, StatusBadge, Textarea } from '../ui/index.jsx';

const rubricCriteria = [
  { key: 'a1', label: 'A1. Individual Contribution to Project Development', max: 18, clo: 'CLO1' },
  { key: 'a2', label: 'A2. Project Management and Planning', max: 15, clo: 'CLO4' },
  { key: 'a3', label: 'A3. Problem Solving and Design Development', max: 12, clo: 'CLO1' },
  { key: 'a4', label: 'A4. Team Collaboration and Task Allocation', max: 9, clo: 'CLO4' },
  { key: 'a5', label: 'A5. Attendance and Supervisor Interaction', max: 6, clo: 'CLO4' },
];

function clampScore(value, max) {
  const score = Number.parseFloat(value);
  if (!Number.isFinite(score)) return 0;
  return Math.round(Math.min(Math.max(score, 0), max) * 2) / 2;
}

export default function SupervisorEvaluationModal({
  team,
  onClose,
  onSubmit,
}) {
  const [scores, setScores] = useState({ ...team.rubric });
  const [feedback, setFeedback] = useState(team.feedback || '');
  const [studentRubrics, setStudentRubrics] = useState(team.studentRubrics || Object.fromEntries((team.memberRecords || []).map(member => [member.id, Object.fromEntries(rubricCriteria.map(({key}) => [key, '']))])));
  const studentScores = Object.fromEntries((team.memberRecords || []).map(member => [member.id, rubricCriteria.reduce((sum, criterion) => sum + clampScore(studentRubrics[member.id]?.[criterion.key], criterion.max), 0)]));
  const isSubmitted = team.status === 'Submitted';
  const rubricTotal = rubricCriteria.reduce((sum, criterion) => sum + clampScore(scores[criterion.key], criterion.max), 0);
  const submittedIndividualScores = Object.values(studentScores).map(Number);
  const total = submittedIndividualScores.length ? submittedIndividualScores.reduce((sum, value) => sum + value, 0) / submittedIndividualScores.length : rubricTotal;

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleScoreChange = (key, value, max) => {
    setScores((current) => ({
      ...current,
      [key]: value === '' ? '' : clampScore(value, max),
    }));
  };

  const handleSubmit = () => {
    const members = team.memberRecords || [];
    if (members.length && members.some(member => rubricCriteria.some(({key}) => studentRubrics[member.id]?.[key] === '' || studentRubrics[member.id]?.[key] === undefined || studentRubrics[member.id]?.[key] === null))) {
      window.alert('Enter an individual score for every student before submitting.');
      return;
    }
    onSubmit({
      score: total,
      studentScores: Object.fromEntries(Object.entries(studentScores).map(([id, value]) => [id, clampScore(value, 60)])),
      studentRubrics: Object.fromEntries(Object.entries(studentRubrics).map(([id, values]) => [id, Object.fromEntries(rubricCriteria.map(({key,max}) => [key, clampScore(values[key], max)]))])),
      rubric: Object.fromEntries(rubricCriteria.map(({ key, max }) => [key, clampScore(scores[key], max)])),
      feedback: feedback.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="supervisor-evaluation-title"
        className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
      >
        <div className="flex items-center justify-between gap-4 bg-navy px-6 py-4 text-white">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={team.status} />
              <span className="text-xs font-medium text-blue-100">
                {team.id} · {team.teamName}
              </span>
            </div>
            <h2 id="supervisor-evaluation-title" className="mt-1 text-lg font-bold">
              {team.projectTitle}
            </h2>
          </div>
          <IconButton
            label="Close evaluation"
            onClick={onClose}
            className="!bg-transparent text-blue-100 hover:!bg-white/10 hover:text-white"
          >
            <X size={20} />
          </IconButton>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          <Card className="space-y-2 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700">
                Evaluation Team Details
              </h3>
              <span className="text-xs text-slate-500">
                Primary Supervisor: {team.primarySupervisor}
              </span>
            </div>
            <p className="text-sm leading-6 text-slate-700">{team.abstract}</p>
            <p className="text-xs text-slate-600">
              <span className="font-semibold text-navy">Team Members:</span>{' '}
              {team.members.join(' · ')}
            </p>
          </Card>

          <section>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><h3 className="text-sm font-bold uppercase tracking-wider text-navy">Individual Student Scores (Out of 60)</h3><Pill tone="blue">Average: {total.toFixed(1)} / 60</Pill></div>
            <div className="space-y-4">{(team.memberRecords || []).map(member => <Card key={member.id} className="space-y-3 p-3"><div className="flex items-center justify-between"><b>{member.name}</b><Pill tone="blue">{studentScores[member.id]} / 60</Pill></div><div className="grid gap-3 sm:grid-cols-2">{rubricCriteria.map(({key,label,max,clo})=><Field key={key} label={`${label} · /${max} · ${clo}`}><Input type="number" min="0" max={max} step="0.5" value={studentRubrics[member.id]?.[key] ?? ''} disabled={isSubmitted} onChange={event=>setStudentRubrics(current=>({...current,[member.id]:{...(current[member.id]||{}),[key]:event.target.value===''?'':clampScore(event.target.value,max)}}))} /></Field>)}</div></Card>)}</div>
          </section>



          <Field label="Committee Feedback & Recommendations">
            <Textarea
              rows="3"
              value={feedback}
              disabled={isSubmitted}
              onChange={(event) => setFeedback(event.target.value)}
              placeholder="Enter constructive feedback, strengths, and recommendations..."
              className="disabled:bg-slate-50"
            />
          </Field>

          {isSubmitted && (
            <div className="rounded-lg border border-green-200 bg-green-50 px-3 py-2 text-xs font-semibold text-green-800">
              Evaluation submitted and recorded (out of 60).
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 border-t bg-slate-50 px-5 py-4 sm:px-6">
          <Button kind="outline" onClick={onClose}>
            {isSubmitted ? 'Close' : 'Cancel'}
          </Button>
          {!isSubmitted && (
            <Button onClick={handleSubmit}>Submit Evaluation</Button>
          )}
        </div>
      </div>
    </div>
  );
}
