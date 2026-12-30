import React, { useState, useEffect } from 'react';
import { Edit3 } from 'lucide-react';
import { Avatar, Button, Card, Field, Input, Pill, StatusBadge, Select, Textarea } from '../components/ui/index.jsx';
import { currentStudentId } from '../data/demoData.js';
import SupervisorRequestPanel from '../components/shared/SupervisorRequestPanel.jsx';

export default function MyTeam({
  teams = [], supervisors = [], teamId, supervisorRequest,
  onSubmitSupervisorRequest, onUpdateTeam, onLeaveTeam,
  enhancements = {}, people = [], onInviteStudent,
}) {
  const team = teams.find((item) => item.id === teamId) || teams.find((item) => item.members?.some((member) => member.id === currentStudentId));
  const members = Array.isArray(team?.members) ? team.members : [];
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(null);
  const [inviteStudentId, setInviteStudentId] = useState('');
  const [zipFile, setZipFile] = useState(null);
  const [currentTime, setCurrentTime] = useState(null);

useEffect(() => {
  const updateTime = () => setCurrentTime(Date.now());

  updateTime();
  const interval = setInterval(updateTime, 60000);

  return () => clearInterval(interval);
}, []);
  const currentLeader = members.find((member) => member.role === 'Team Leader');
  const isMember = members.some((member) => member.id === currentStudentId);
  const isLeader = currentLeader?.id === currentStudentId;
  const submission = (enhancements.submissions || []).find((item) => item.teamId === team?.id);
  const submissionStart = enhancements.startDate ? new Date(enhancements.startDate).getTime() : null;
  const submissionEnd = enhancements.deadline ? new Date(enhancements.deadline).getTime() : null;
  const submissionOpen =submissionStart !== null &&submissionEnd !== null &&currentTime >= submissionStart &&currentTime <= submissionEnd;
  const deadlinePassed = !submissionOpen;

  if (!team) return <Card className="p-8 text-center text-sm text-slate-500">You are not currently assigned to a team.</Card>;

  const beginEditing = () => {
    if (editing) { setEditing(false); setDraft(null); return; }
    setDraft({ ...team, members: members.map((member) => ({ ...member })) });
    setEditing(true);
  };
  const changeDraft = (field, value) => setDraft((current) => ({ ...current, [field]: value }));
  const changeLeader = (studentId) => setDraft((current) => ({ ...current, members: current.members.map((member) => ({ ...member, role: member.id === studentId ? 'Team Leader' : 'Member' })) }));
  const saveTeam = () => {
    const internalStatus = draft.status === 'Full' ? 'Full' : 'Request Only';
    onUpdateTeam?.(team.id, { ...draft, status: internalStatus, joinMode: draft.status === 'Full' ? (draft.joinMode || 'Open') : 'Request Only' });
    setEditing(false);
    setDraft(null);
  };
  const submitZip = () => {
    if (!zipFile) return alert('Choose a ZIP file first.');
    if (!zipFile.name.toLowerCase().endsWith('.zip')) return alert('Only ZIP files are accepted.');
    if (deadlinePassed) return alert('The submission deadline is not set or has passed.');
    window.dispatchEvent(new CustomEvent('gradmatch-submit-final', { detail: { teamId: team.id, file: zipFile } }));
    setZipFile(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-extrabold text-navy">My Team</h1><p className="mt-1 text-sm text-slate-500">Team members and final project submission.</p></div>
        <div className="flex gap-2">{isMember && <Button kind="outline" onClick={() => onLeaveTeam?.(team.id)}>Leave Team</Button>}{isLeader && <Button kind="outline" onClick={beginEditing}><Edit3 size={15} />{editing ? 'Close Settings' : 'Edit Team'}</Button>}</div>
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="p-5 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-bold text-navy">{team.name}</h2><p className="mt-1 text-xs text-slate-500">{members.length} / {team.size} members</p></div><div className="flex gap-2"><Pill tone={team.status === 'Full' || members.length >= team.size ? 'green' : 'blue'}>{team.status === 'Full' || members.length >= team.size ? 'Full' : 'Request Only'}</Pill></div></div>
          <p className="mt-3 text-sm text-slate-600">{team.description}</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">{members.map((member) => <div key={member.id} className="flex items-center gap-3 rounded-lg border p-3"><Avatar name={member.name} /><div><p className="text-sm font-semibold text-navy">{member.name}</p><p className="text-xs text-slate-500">{member.role || 'Member'}</p>{member.skills?.length > 0 && <p className="mt-1 text-[11px] text-blue-700">{member.skills.map((skill) => typeof skill === 'string' ? skill : `${skill.name} (${skill.proficiency || 'Beginner'})`).join(' · ')}</p>}</div></div>)}</div>
        </Card>
        <Card className="p-5"><h2 className="font-bold text-navy">Team Overview</h2><p className="mt-3 text-sm">Domain: {team.domain}</p><p className="mt-2 text-sm">Status: {team.status === 'Full' || members.length >= team.size ? 'Full' : 'Request Only'}</p><p className="mt-2 text-sm">Team leader: {currentLeader?.name || 'Not assigned'}</p><p className="mt-2 text-sm">Supervisors: {(team.assignedSupervisors || (team.supervisor ? [team.supervisor] : [])).map(s=>s.name).join(', ') || 'Not assigned'}</p></Card>
      </div>



      <Card className="space-y-3 p-5">
        <h2 className="font-bold text-navy">Final Project ZIP Submission</h2>
        <p className="text-sm">Submission opens: <b>{enhancements.startDate ? new Date(enhancements.startDate).toLocaleString() : 'Not announced'}</b></p><p className="text-sm">Deadline: <b>{enhancements.deadline ? new Date(enhancements.deadline).toLocaleString() : 'Not announced'}</b></p>
        {isLeader && <div className="flex flex-wrap items-center gap-3"><input type="file" accept=".zip,application/zip" onChange={(event) => setZipFile(event.target.files?.[0] || null)} /><Button disabled={!zipFile || deadlinePassed} onClick={submitZip}>Submit ZIP Folder</Button></div>}
        {!submissionOpen && <p className="text-xs text-amber-700">Submission is available only between the published start date and deadline.</p>}
        <p className="text-sm">Status: <b>{submission?.status || 'Not submitted'}</b>{submission?.submittedAt ? ` · ${new Date(submission.submittedAt).toLocaleString()}` : ''}</p>
        {submission && <p className="text-xs text-slate-600">Submitted file: {submission.fileName}</p>}
      </Card>

      {isLeader && team.status !== 'Full' && <Card className="space-y-3 p-5"><h2 className="font-bold text-navy">Invite a Student</h2><div className="flex flex-wrap gap-2"><Select value={inviteStudentId} onChange={(event) => setInviteStudentId(event.target.value)}><option value="">Select student</option>{people.filter((person) => !members.some((member) => member.id === person.id)).map((person) => <option key={person.id} value={person.id}>{person.name} · {person.major}</option>)}</Select><Button disabled={!inviteStudentId} onClick={() => { onInviteStudent?.(team.id, inviteStudentId); setInviteStudentId(''); }}>Invite Student</Button></div></Card>}

      {editing && draft && <Card className="space-y-4 p-5"><h2 className="font-bold text-navy">Edit Team Settings</h2><Field label="Team Name"><Input value={draft.name || ''} onChange={(event) => changeDraft('name', event.target.value)} /></Field><Field label="Description"><Textarea rows="3" value={draft.description || ''} onChange={(event) => changeDraft('description', event.target.value)} /></Field><Field label="Team Leader"><Select value={draft.members.find((member) => member.role === 'Team Leader')?.id || ''} onChange={(event) => changeLeader(event.target.value)}>{draft.members.map((member) => <option key={member.id} value={member.id}>{member.name}</option>)}</Select></Field><Field label="Team Status"><Select value={draft.status === 'Full' ? 'Full' : 'Request Only'} onChange={(event) => changeDraft('status', event.target.value)}><option>Request Only</option><option>Full</option></Select></Field><div className="flex gap-2"><Button onClick={saveTeam}>Save Changes</Button><Button kind="outline" onClick={beginEditing}>Cancel</Button></div></Card>}

      <SupervisorRequestPanel team={team} supervisors={supervisors} teams={teams} currentStudentId={currentStudentId} request={supervisorRequest} onSubmit={(preferredIds) => onSubmitSupervisorRequest?.(team.id, preferredIds)} />
    </div>
  );
}
