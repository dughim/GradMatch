import React from 'react';
import { CalendarDays, Video } from 'lucide-react';
import { Button, Card } from '../components/ui/index.jsx';

export default function MySchedule({ teams = [], supervisors = [], enhancements = {}, setPage }) {
  const today = new Date().toISOString().slice(0, 10);
  const myTeams = teams.filter((team) => team.members?.some((member) => member.id === 'current-student'));
  const teamIds = myTeams.map((team) => team.id);
  const meetings = (enhancements.meetings || [])
    .filter((item) => !item.cancelled && item.date >= today && (item.teamIds || [item.teamId]).some((id) => teamIds.includes(id)))
    .sort((a, b) => `${a.date} ${a.time || ''}`.localeCompare(`${b.date} ${b.time || ''}`));
  const discussions = (enhancements.committees || [])
    .filter((item) => item.discussionDate >= today && (item.teamIds || []).some((id) => teamIds.includes(id)))
    .flatMap((committee) => (committee.teamIds || []).filter((id) => teamIds.includes(id)).map((teamId) => ({ ...committee, teamId })));

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-extrabold text-navy">My Schedule</h1><p className="mt-1 text-sm text-slate-500">All scheduled supervisor meetings and committee discussions for your teams.</p></div>
        <Button kind="outline" onClick={() => setPage?.('Dashboard')}>Back to Home</Button>
      </div>
      <Card className="space-y-3 p-5">
        <div className="flex items-center gap-2"><CalendarDays size={18} className="text-gold"/><h2 className="font-bold text-navy">Supervisor Meetings</h2></div>
        {meetings.map((meeting) => {
          const team = teams.find((item) => (meeting.teamIds || []).includes(item.id));
          return <div key={meeting.id} className="rounded-lg border p-4 text-sm">
            <div className="flex flex-wrap items-start justify-between gap-2"><div><b className="text-navy">{meeting.title}</b><p className="mt-1 text-xs text-slate-500">{meeting.teamName || team?.name || 'Team meeting'} · {meeting.date} · {meeting.time}</p></div><span className="rounded-full bg-sky-50 px-2 py-1 text-xs font-semibold text-sky-800">{meeting.type}</span></div>
            {meeting.type === 'Online Meeting' ? <a className="mt-2 inline-flex items-center gap-1 text-xs text-blue-700 underline" href={meeting.link} target="_blank" rel="noreferrer"><Video size={13}/>Join meeting</a> : <p className="mt-2 text-xs text-slate-600">Location: {meeting.location || 'Not provided'}</p>}
            {meeting.notes && <p className="mt-2 text-xs text-slate-500">{meeting.notes}</p>}
          </div>;
        })}
        {!meetings.length && <p className="text-sm text-slate-500">No supervisor meetings scheduled for your team yet.</p>}
      </Card>
      <Card className="space-y-3 p-5">
        <div className="flex items-center gap-2"><CalendarDays size={18} className="text-gold"/><h2 className="font-bold text-navy">Committee Discussions</h2></div>
        {discussions.map((item) => <div key={`${item.id}-${item.teamId}`} className="rounded-lg border p-4 text-sm"><b className="text-navy">{item.name}</b><p className="mt-1 text-xs text-slate-500">{teams.find((team) => team.id === item.teamId)?.name || 'Team'} · {item.discussionDate || 'Date not set'}</p><p className="mt-1 text-xs text-slate-600">Committee members: {(item.memberIds || []).map((id) => supervisors.find((supervisor) => supervisor.id === id)?.name || id).join(', ') || 'Not assigned'}</p></div>)}
        {!discussions.length && <p className="text-sm text-slate-500">No committee discussions scheduled yet.</p>}
      </Card>
    </div>
  );
}
