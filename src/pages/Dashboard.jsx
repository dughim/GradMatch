import React from 'react';
import {
  ChevronRight,
  CalendarDays,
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
import { normalizeStudentSkills } from '../data/studentSkills.js';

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
  const skills = normalizeStudentSkills(profile?.skills);
  const myTeams = teams.filter((team) => team.members?.some((member) => member.id === profile?.id));
  const myTeamIds = myTeams.map((team) => team.id);
  const today = new Date().toISOString().slice(0, 10);
  const upcomingMeetings = (enhancements.meetings || [])
    .filter((meeting) => !meeting.cancelled && meeting.date >= today && (meeting.teamIds || [meeting.teamId]).some((id) => myTeamIds.includes(id)))
    .sort((first, second) => `${first.date} ${first.time || ''}`.localeCompare(`${second.date} ${second.time || ''}`))
    .slice(0, 2);
  const upcomingCommittees = (enhancements.committees || [])
    .filter((committee) => (committee.teamIds || []).some((id) => myTeamIds.includes(id)) && committee.discussionDate >= today)
    .sort((first, second) => first.discussionDate.localeCompare(second.discussionDate))
    .slice(0, 2);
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
              <Pill key={skill.name} tone="gray">
                {skill.name} · {skill.proficiency}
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

      <Card className="space-y-3 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-bold text-navy">My Schedule</h2>
            <p className="mt-1 text-xs text-slate-500">Upcoming team meetings and committee discussions.</p>
          </div>
          <Button kind="outline" size="sm" onClick={() => setPage('My Schedule')}>Open Schedule</Button>
        </div>
        {[...upcomingMeetings.map((item) => ({ ...item, scheduleType: 'Meeting' })), ...upcomingCommittees.map((item) => ({ ...item, date: item.discussionDate, scheduleType: 'Committee Discussion' }))]
          .sort((first, second) => String(first.date).localeCompare(String(second.date)))
          .map((item) => (
            <div key={`${item.scheduleType}-${item.id}`} className="flex items-start gap-3 rounded-lg border p-3">
              <CalendarDays size={16} className="mt-0.5 text-gold" />
              <div className="min-w-0 text-sm">
                <p className="font-semibold text-navy">{item.title || item.name} · {item.scheduleType}</p>
                <p className="text-xs text-slate-500">{item.date}{item.time ? ` · ${item.time}` : ''}</p>
                {item.scheduleType === 'Meeting' && <p className="text-xs text-slate-500">{item.location || item.link || supervisors.find((supervisor) => supervisor.id === item.supervisorId)?.name || 'Location to be confirmed'}</p>}
              </div>
            </div>
          ))}
        {!upcomingMeetings.length && !upcomingCommittees.length && <p className="text-sm text-slate-500">No upcoming meetings or committee discussions.</p>}
      </Card>

    </div>
  );
}
