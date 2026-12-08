import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Button, Card, Field, IconButton, Input, Pill, StatusBadge, Textarea } from '../ui/index.jsx';

const rubricCriteria = [
  { key: 'c1', label: '1. Problem Definition & Analysis', max: 10 },
  { key: 'c2', label: '2. System Design & Implementation', max: 12 },
  { key: 'c3', label: '3. Testing & Experimental Results', max: 10 },
  { key: 'c4', label: '4. Documentation & Presentation', max: 8 },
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
  const isSubmitted = team.status === 'Submitted';
  const total = rubricCriteria.reduce(
    (sum, criterion) =>
      sum + clampScore(scores[criterion.key], criterion.max),
    0,
  );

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
    onSubmit({
      score: total,
      rubric: Object.fromEntries(
        rubricCriteria.map(({ key, max }) => [key, clampScore(scores[key], max)]),
      ),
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
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-bold uppercase tracking-wider text-navy">
                Evaluation Rubric (Out of 40)
              </h3>
              <Pill tone="blue">Total Score: {total} / 40</Pill>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {rubricCriteria.map(({ key, label, max }) => (
                <Card key={key} className="p-3.5">
                  <Field label={`${label} · Max: ${max}`}>
                    <Input
                      type="number"
                      min="0"
                      max={max}
                      step="0.5"
                      value={scores[key]}
                      disabled={isSubmitted}
                      onChange={(event) =>
                        handleScoreChange(key, event.target.value, max)
                      }
                    />
                  </Field>
                </Card>
              ))}
            </div>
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
              Evaluation submitted and recorded (out of 40).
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
