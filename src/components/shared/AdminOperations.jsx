import React, { useState } from 'react';
import { Button, Card, Field, Input } from '../ui/index.jsx';

const ranks = ['Professor', 'Associate Professor', 'Assistant Professor', 'Lecturer'];

function workloadFor(supervisor, teams, enhancements) {
  const rank = supervisor.supervisorRank || 'Assistant Professor';
  const targetHours = Number(enhancements.rankWorkloadHours?.[rank] ?? 40);
  const saved = enhancements.workload?.[supervisor.id] || {};
  const courseLoad = Math.max(0, Number(saved.courseLoad) || 0);
  const gp2Students = Math.max(0, Number(saved.gp2Students) || 0);
  const assignedTeams = teams.filter((team) =>
    (team.supervisorIds || (team.supervisorId ? [team.supervisorId] : [])).includes(supervisor.id));
  const remainingHours = Math.max(0, targetHours - courseLoad - gp2Students * 0.5);
  const gp1Capacity = Math.floor(remainingHours / 0.25);
  const usedHours = courseLoad + gp2Students * 0.5 + gp1Capacity * 0.25;
  return { rank, targetHours, courseLoad, gp2Students, assignedTeams, gp1Capacity, usedHours };
}

export default function AdminOperations({
  teams = [],
  supervisors = [],
  enhancements = {},
  submissions = [],
  onEnhancementsChange,
  onSaveCommittee,
  onDecideRecommendation,
}) {
  const [committeeName, setCommitteeName] = useState('');
  const [committeeDate, setCommitteeDate] = useState('');
  const [committeeMemberIds, setCommitteeMemberIds] = useState([]);
  const [committeeTeamIds, setCommitteeTeamIds] = useState([]);

  const updateSetting = (field, value) => onEnhancementsChange?.({ [field]: value });
  const saveCommittee = () => {
    if (!committeeName.trim() || !committeeDate || !committeeMemberIds.length || !committeeTeamIds.length) return;
    onSaveCommittee?.({ name: committeeName.trim(), discussionDate: committeeDate, memberIds: committeeMemberIds, teamIds: committeeTeamIds });
    setCommitteeName('');
    setCommitteeDate('');
    setCommitteeMemberIds([]);
    setCommitteeTeamIds([]);
  };

  return (
    <div className="space-y-5">
      <Card className="space-y-4 p-5">
        <div>
          <h2 className="font-bold text-navy">Team Size and Project Deadlines</h2>
          <p className="mt-1 text-xs text-slate-500">These settings apply to new student teams and final ZIP submissions.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Minimum team size"><Input type="number" min="1" value={enhancements.minTeamSize ?? 2} onChange={(event) => updateSetting('minTeamSize', Math.min(Number(enhancements.maxTeamSize ?? 4), Math.max(1, Number(event.target.value) || 1)))} /></Field>
          <Field label="Maximum team size"><Input type="number" min={enhancements.minTeamSize ?? 2} value={enhancements.maxTeamSize ?? 4} onChange={(event) => updateSetting('maxTeamSize', Math.max(Number(enhancements.minTeamSize ?? 2), Number(event.target.value) || 2))} /></Field>
          <Field label="Supervisor assignment deadline"><Input type="datetime-local" value={enhancements.supervisorAssignmentDeadline || ''} onChange={(event) => updateSetting('supervisorAssignmentDeadline', event.target.value)} /></Field>
          <Field label="Final ZIP submission start"><Input type="datetime-local" value={enhancements.startDate || ''} onChange={(event) => updateSetting('startDate', event.target.value)} /></Field>
          <Field label="Final ZIP submission deadline"><Input type="datetime-local" value={enhancements.deadline || ''} onChange={(event) => updateSetting('deadline', event.target.value)} /></Field>
        </div>
        <p className="text-xs text-slate-500">Assignment and submission windows are enforced in the prototype while the page is open.</p>
      </Card>

      <Card className="space-y-4 p-5">
        <div>
          <h2 className="font-bold text-navy">Committee Management</h2>
          <p className="mt-1 text-xs text-slate-500">Create a committee discussion and assign supervisors to teams.</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Committee name"><Input value={committeeName} onChange={(event) => setCommitteeName(event.target.value)} placeholder="Committee A" /></Field>
          <Field label="Discussion date"><Input type="date" value={committeeDate} onChange={(event) => setCommitteeDate(event.target.value)} /></Field>
          <Field label="Committee supervisors">
            <select multiple value={committeeMemberIds} onChange={(event) => setCommitteeMemberIds([...event.target.selectedOptions].map((option) => option.value))} className="min-h-28 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100">
              {supervisors.map((supervisor) => <option key={supervisor.id} value={supervisor.id}>{supervisor.name}</option>)}
            </select>
          </Field>
          <Field label="Assigned teams">
            <select multiple value={committeeTeamIds.map(String)} onChange={(event) => setCommitteeTeamIds([...event.target.selectedOptions].map((option) => teams.find((team) => String(team.id) === option.value)?.id).filter((id) => id !== undefined))} className="min-h-28 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100">
              {teams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}
            </select>
          </Field>
        </div>
        <Button onClick={saveCommittee} disabled={!committeeName.trim() || !committeeDate || !committeeMemberIds.length || !committeeTeamIds.length}>Publish Committee Discussion</Button>
        <div className="space-y-2">
          {(enhancements.committees || []).map((committee) => <div key={committee.id} className="rounded-lg border p-3 text-sm">
            <b className="text-navy">{committee.name}</b><span className="ml-2 text-xs text-slate-500">{committee.discussionDate}</span>
            <p className="mt-1 text-xs text-slate-600">Members: {(committee.memberIds || []).map((id) => supervisors.find((supervisor) => supervisor.id === id)?.name || id).join(', ')}</p>
            <p className="text-xs text-slate-600">Teams: {(committee.teamIds || []).map((id) => teams.find((team) => team.id === id)?.name || id).join(', ')}</p>
          </div>)}
          {!(enhancements.committees || []).length && <p className="text-sm text-slate-500">No committees have been published.</p>}
        </div>
      </Card>

      <Card className="space-y-4 p-5">
        <div>
          <h2 className="font-bold text-navy">Workload Targets by Academic Rank</h2>
          <p className="mt-1 text-xs text-slate-500">GP1 student capacity = floor((target − course load − GP2 students × 0.5) ÷ 0.25).</p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {ranks.map((rank) => <Field key={rank} label={`${rank} workload target (hours)`}>
            <Input type="number" min="0" step="0.5" value={enhancements.rankWorkloadHours?.[rank] ?? 40} onChange={(event) => updateSetting('rankWorkloadHours', { ...(enhancements.rankWorkloadHours || {}), [rank]: Math.max(0, Number(event.target.value) || 0) })} />
          </Field>)}
        </div>
        <h3 className="font-semibold text-navy">Supervisor Workload Overview</h3>
        <div className="space-y-3">
          {supervisors.map((supervisor) => {
            const workload = workloadFor(supervisor, teams, enhancements);
            return <div key={supervisor.id} className="grid gap-2 border-b pb-3 text-sm last:border-0 sm:grid-cols-[1fr_auto]">
              <div><b className="text-navy">{supervisor.name}</b><p className="text-xs text-slate-500">{workload.rank} · GP1 capacity: {workload.gp1Capacity} students · {workload.assignedTeams.length} assigned teams</p>
                {!!workload.assignedTeams.length && <p className="mt-1 text-xs text-slate-500">{workload.assignedTeams.map((team) => team.name).join(' · ')}</p>}
              </div>
              <span className="font-semibold text-navy">{workload.usedHours.toFixed(1)} / {workload.targetHours} hours</span>
            </div>;
          })}
        </div>
      </Card>

      <Card className="space-y-3 p-5">
        <h2 className="font-bold text-navy">High-Priority Supervisor Recommendations</h2>
        {(enhancements.recommendations || []).map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 text-sm">
          <div><b className="text-navy">{(item.students || []).map((student) => `${student.studentName} · ${student.studentId}`).join(', ')}</b><p className="mt-1">Recommended by {item.supervisorName} · {item.reason}</p><p className="text-xs font-bold text-amber-700">High priority · {item.status}</p></div>
          {item.status === 'Pending' && <div className="flex gap-2"><Button size="sm" onClick={() => onDecideRecommendation?.(item.id, 'Approved')}>Approve</Button><Button kind="outline" size="sm" onClick={() => onDecideRecommendation?.(item.id, 'Rejected')}>Reject</Button></div>}
        </div>)}
        {!(enhancements.recommendations || []).length && <p className="text-sm text-slate-500">No recommendations have been submitted.</p>}
      </Card>

      <Card className="space-y-3 p-5">
        <h2 className="font-bold text-navy">Final Project Submissions</h2>
        {submissions.map((submission) => <div key={submission.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 text-sm">
          <div><b className="text-navy">{teams.find((team) => team.id === submission.teamId)?.name || 'Team'}</b><p>{submission.fileName} · {new Date(submission.submittedAt).toLocaleString()} · {submission.status}</p></div>
          <a className="text-blue-700 underline" href={submission.dataUrl} download={submission.fileName}>Download ZIP</a>
        </div>)}
        {!submissions.length && <p className="text-sm text-slate-500">No final submissions yet.</p>}
        <div className="border-t pt-3"><h3 className="text-sm font-bold text-navy">Teams awaiting submission</h3>
          {teams.filter((team) => !submissions.some((submission) => submission.teamId === team.id)).map((team) => <p key={team.id} className="py-1 text-sm text-slate-600">{team.name} · Pending</p>)}
        </div>
      </Card>
    </div>
  );
}
