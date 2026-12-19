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
  CardButton,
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

export default function Dashboard({ setPage, profile, enhancements = {}, teams = [], supervisors = [] }) {
  const profileName = profile?.name?.split(' ')[0] || 'Student';
  const interests = profile?.interests || [];
  const skills = profile?.skills || [];
  const myTeamIds = teams.filter((team) => team.members?.some((member) => member.id === profile?.id || member.id === 'current-student')).map((team) => team.id);
  const upcomingMeetings = (enhancements.meetings || []).filter((item) => !item.cancelled && (item.teamIds || []).some((id) => myTeamIds.includes(id)) && item.date).sort((a, b) => `${a.date} ${a.time || ''}`.localeCompare(`${b.date} ${b.time || ''}`));
  const upcomingCommittees = (enhancements.committees || []).filter((item) => (item.teamIds || []).some((id) => myTeamIds.includes(id)) && item.discussionDate);
  return (
    <div className="space-y-6">

      {/* Welcome Section */}
      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-extrabold text-navy">
            Welcome, {profileName}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            {profile?.major} · {profile?.year}
          </p>
        </div>

        {/* Profile Completion */}
        <Card className="min-w-56 p-4">
          <div className="flex justify-between text-xs font-semibold">
            <span>Profile Completion</span>
            <span className="text-green-700">{profile?.email && profile?.skills?.length ? '100%' : '75%'}</span>
          </div>

          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
            <div className={`h-full rounded-full bg-green-500 ${profile?.email && profile?.skills?.length ? 'w-full' : 'w-3/4'}`} />
          </div>
        </Card>

      </div>

      {/* Quick Navigation Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

        {quickActions.map((action) => {
          const Icon = action.icon;

          return (
            <CardButton
              key={action.title}
              onClick={() => setPage(action.page)}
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
            </CardButton>
          );
        })}

      </div>

      <Card className="space-y-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-bold text-navy">My Schedule</h2><p className="mt-1 text-xs text-slate-500">Team meetings and committee discussions.</p></div><Button kind="outline" size="sm" onClick={() => setPage('My Schedule')}>Open Full Schedule</Button></div>
        {upcomingMeetings.slice(0, 3).map((item) => <div key={item.id} className="rounded-lg border p-3 text-sm"><b>{item.title}</b><p className="text-xs text-slate-500">{item.date} · {item.time} · {item.teamName || 'Team meeting'}</p><p className="text-xs text-slate-600">{item.type === 'Online Meeting' ? 'Online' : item.location || 'On campus'}</p></div>)}
        {upcomingCommittees.map((item) => <div key={item.id} className="rounded-lg border border-amber-200 bg-amber-50/40 p-3 text-sm"><b>{item.name} · Committee discussion</b><p className="text-xs text-slate-600">{item.discussionDate} · {(item.memberIds || []).map((id) => supervisors.find((supervisor) => supervisor.id === id)?.name || id).join(', ')}</p></div>)}
        {!upcomingMeetings.length && !upcomingCommittees.length && <p className="text-sm text-slate-500">No meetings or committee discussions have been scheduled yet.</p>}
      </Card>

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
            {interests.map((interest) => (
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
            {skills.map((skill) => (
              <Pill key={typeof skill === 'string' ? skill : skill.name} tone="gray">
                {typeof skill === 'string' ? skill : `${skill.name} (${skill.proficiency})`}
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
