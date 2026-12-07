import React from 'react';
import { Card, Pill } from '../ui/index.jsx';

const pageContent = {
  Settings: ['Account Settings', 'Manage notifications, privacy, and account preferences.'],
  'My Teams': [
    'My Supervised Teams',
    'Review teams connected with your supervisor workspace.',
  ],
  Recommendations: [
    'Supervisor Recommendations',
    'Review supervisor fit, expertise alignment, and available capacity.',
  ],
  'Project Ideas': [
    'Project Ideas & Research Topics',
    'Browse proposed topics, required skills, and project descriptions.',
  ],
  Evaluations: [
    'Rubric-Based Evaluation',
    'Review milestones, feedback, scoring criteria, and submitted deliverables.',
  ],
  Students: [
    'Student Management',
    'Search students, inspect profile completion, and review eligibility.',
  ],
  Teams: ['Team Management', 'Monitor team size, recruitment, visibility, and formation status.'],
  Supervisors: [
    'Supervisor Management',
    'Manage supervisor profiles, expertise areas, and capacity.',
  ],
  Analytics: [
    'Department Analytics',
    'Explore team formation, skill coverage, project domains, and evaluation outcomes.',
  ],
};

export default function PlaceholderView({ page, role }) {
  const [title, description] = pageContent[page] || [
    page,
    'Workspace preview — this area is ready for the next implementation stage.',
  ];

  return (
    <Card className="p-8">
      <Pill tone="blue">{role} workspace</Pill>
      <h1 className="mt-4 text-2xl font-extrabold text-navy">{title}</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{description}</p>
      <div className="mt-6 grid gap-3 md:grid-cols-3">
        {['Overview', 'Recommendations', 'Activity'].map((label) => (
          <div key={label} className="rounded-lg border bg-slate-50 p-4">
            <div className="text-sm font-bold text-navy">{label}</div>
            <div className="mt-2 text-xs text-slate-500">Starter module · Demo state</div>
          </div>
        ))}
      </div>
    </Card>
  );
}
