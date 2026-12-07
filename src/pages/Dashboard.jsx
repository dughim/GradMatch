import React from 'react';
import {
  ChevronRight,
  Mail,
  UserPlus,
  Users,
  UsersRound,
} from 'lucide-react';

import {
  Button,
  Card,
  Pill,
} from '../components/ui/index.jsx';

// Dashboard navigation cards
const quickActions = [
  {
    icon: Users,
    title: 'Find Teammates',
    description: 'Discover compatible students',
    page: 'Find Teammates',
  },
  {
    icon: UsersRound,
    title: 'Find Teams',
    description: 'Explore recruiting teams',
    page: 'Find Teams',
  },
  {
    icon: UserPlus,
    title: 'Create a Team',
    description: 'Start a new graduation team',
    page: 'Create a Team',
  },
  {
    icon: Mail,
    title: 'My Requests',
    description: 'Track invitations and requests',
    page: 'My Requests',
  },
];

// Recommended next steps
const recommendedSteps = [
  {
    title: 'Explore teammate matches',
    description: 'Review students ranked by compatibility.',
    page: 'Find Teammates',
  },
  {
    title: 'Review available teams',
    description: 'Find teams that need your skills.',
    page: 'Find Teams',
  },
  {
    title: 'Complete your team plan',
    description: 'Discuss goals and skill gaps with teammates.',
    page: 'My Team',
  },
];

// Student matching profile
const currentInterests = [
  'Artificial Intelligence',
  'Web Development',
  'Healthcare',
];

const topSkills = [
  'Python',
  'React',
  'SQL',
  'Machine Learning',
];

export default function Dashboard({ setPage }) {
  return (
    <div className="space-y-6">

      {/* Welcome Section */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-extrabold text-navy">
            Welcome, Mohammad
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Computer Science · 4th Year
          </p>
        </div>

        {/* Profile Completion */}
        <Card className="min-w-56 p-4">
          <div className="flex justify-between text-xs font-semibold">
            <span>Profile Completion</span>
            <span className="text-green-700">100%</span>
          </div>

          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full w-full rounded-full bg-green-500" />
          </div>
        </Card>

      </div>

      {/* Quick Navigation Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {quickActions.map((action) => {
          const Icon = action.icon;

          return (
            <button
              key={action.title}
              onClick={() => setPage(action.page)}
              className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-soft transition hover:-translate-y-1 hover:border-amber-300"
            >
              <Icon
                size={28}
                className="mb-5 text-gold"
              />

              <div className="font-bold text-navy">
                {action.title}
              </div>

              <p className="mt-1 text-xs text-slate-500">
                {action.description}
              </p>
            </button>
          );
        })}

      </div>

      {/* Dashboard Bottom Section */}
      <div className="grid gap-5 xl:grid-cols-3">

        {/* Recommended Next Steps */}
        <Card className="p-5 xl:col-span-2">

          <div className="flex items-center justify-between">
            <h2 className="font-bold text-navy">
              Recommended next steps
            </h2>

            <Pill tone="green">
              Profile ready
            </Pill>
          </div>

          <div className="mt-4 space-y-3">

            {recommendedSteps.map((step) => (
              <button
                key={step.title}
                onClick={() => setPage(step.page)}
                className="flex w-full items-center justify-between rounded-lg border border-slate-100 p-3 text-left hover:bg-slate-50"
              >
                <div>
                  <div className="text-sm font-semibold text-navy">
                    {step.title}
                  </div>

                  <div className="mt-1 text-xs text-slate-500">
                    {step.description}
                  </div>
                </div>

                <ChevronRight size={17} />
              </button>
            ))}

          </div>
        </Card>

        {/* Matching Profile */}
        <Card className="p-5">

          <h2 className="font-bold text-navy">
            Your matching profile
          </h2>

          {/* Interests */}
          <p className="mt-2 text-xs text-slate-500">
            Current interests
          </p>

          <div className="mt-2 flex flex-wrap gap-2">
            {currentInterests.map((interest) => (
              <Pill key={interest}>
                {interest}
              </Pill>
            ))}
          </div>

          {/* Skills */}
          <p className="mt-4 text-xs text-slate-500">
            Top skills
          </p>

          <div className="mt-2 flex flex-wrap gap-2">
            {topSkills.map((skill) => (
              <Pill key={skill} tone="gray">
                {skill}
              </Pill>
            ))}
          </div>

          {/* Edit Profile */}
          <Button
            kind="outline"
            className="mt-5 w-full"
            onClick={() => setPage('Profile')}
          >
            Edit Profile
          </Button>

        </Card>

      </div>

    </div>
  );
}
