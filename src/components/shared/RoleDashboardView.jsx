import React from 'react';
import {
  ChartNoAxesCombined,
  ClipboardCheck,
  Lightbulb,
  Sparkles,
  Users,
  UsersRound,
} from 'lucide-react';
import { Card } from '../ui/index.jsx';

const supervisorActions = [
  [
    'Recommended Teams',
    'Review AI-ranked teams seeking a supervisor.',
    'Recommendations',
    Sparkles,
  ],
  ['Project Ideas', 'Publish research topics and project opportunities.', 'Project Ideas', Lightbulb],
  [
    'Evaluation Workspace',
    'Review milestones and rubric-based submissions.',
    'Evaluations',
    ClipboardCheck,
  ],
];

const adminActions = [
  ['Student Directory', 'Search students and profile readiness.', 'Students', Users],
  ['Team Oversight', 'Monitor team formation and recruitment.', 'Teams', UsersRound],
  [
    'Department Analytics',
    'Review participation and project outcomes.',
    'Analytics',
    ChartNoAxesCombined,
  ],
];

const supervisorMetrics = [
  ['Teams to Review', '8'],
  ['Open Project Ideas', '12'],
  ['Pending Evaluations', '5'],
];

const adminMetrics = [
  ['Registered Students', '248'],
  ['Active Teams', '62'],
  ['Pending Reviews', '17'],
];

const supervisorWorkflow = [
  'Review team fit and project alignment',
  'Publish or update project ideas',
  'Evaluate progress using department rubrics',
];

const adminWorkflow = [
  'Monitor profile completion',
  'Review team composition and capacity',
  'Export department analytics',
];

export default function RoleDashboardView({ role, setPage }) {
  const isSupervisor = role === 'Supervisor';
  const actions = isSupervisor ? supervisorActions : adminActions;
  const metrics = isSupervisor ? supervisorMetrics : adminMetrics;
  const workflow = isSupervisor ? supervisorWorkflow : adminWorkflow;

  return (
    <div>
      <h1 className="text-2xl font-extrabold text-navy">
        {isSupervisor ? 'Supervisor Dashboard' : 'Department Admin Dashboard'}
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        {isSupervisor
          ? 'Manage project opportunities, team recommendations, and evaluations.'
          : 'Monitor department-wide team formation and project activity.'}
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {metrics.map(([label, value]) => (
          <Card key={label} className="p-5">
            <div className="text-xs font-semibold text-slate-500">{label}</div>
            <div className="mt-2 text-3xl font-extrabold text-navy">{value}</div>
            <div className="mt-1 text-[10px] text-green-700">Demo data</div>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {actions.map(([title, description, destination, Icon]) => (
          <button
            key={destination}
            onClick={() => setPage(destination)}
            className="rounded-xl border bg-white p-5 text-left shadow-soft hover:border-amber-300"
          >
            <Icon size={27} className="mb-4 text-gold" />
            <div className="font-bold text-navy">{title}</div>
            <p className="mt-2 text-xs leading-5 text-slate-500">{description}</p>
            <div className="mt-4 text-xs font-bold text-blue-700">Open workspace →</div>
          </button>
        ))}
      </div>

      <Card className="mt-6 p-5">
        <h2 className="font-bold text-navy">
          {isSupervisor ? 'Supervisor workflow' : 'Department overview'}
        </h2>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {workflow.map((item, index) => (
            <div key={item} className="rounded-lg bg-slate-50 p-3 text-xs text-slate-700">
              <span className="mr-2 font-bold text-gold">0{index + 1}</span>
              {item}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
