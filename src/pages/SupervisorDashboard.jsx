import React, { useMemo, useState } from 'react';
import { ClipboardCheck, UsersRound } from 'lucide-react';
import { Button, Card, CardButton, Field, Input, MetricCard, Pill, Select } from '../components/ui/index.jsx';

const defaultWorkload = { courseLoad: 0, gp2Students: 0, gp1Students: 0 };
const getCommitteeScore = (scores, teamId, memberId) => scores?.[`${teamId}:${memberId}`];

export default function SupervisorDashboard({
  setPage,
  supervisedTeams = [],
  allTeams = [],
  evaluationTeams = [],
  profile,
  supervisors = [],
  onSupervisorChange,
  enhancements = {},
  onSaveWorkload,
  onSubmitRecommendation,
  onSaveMeeting,
  onSaveDiscussionScore,
}) {
  const [meeting, setMeeting] = useState(() => ({ title: '', date: '', time: '', type: 'On-Campus Meeting', location: profile?.officeLocation || '', link: '', notes: '', teamId: supervisedTeams[0]?.id || '' }));
  const [editingMeetingId, setEditingMeetingId] = useState(null);
  const [discussionDraft, setDiscussionDraft] = useState({});
  const [recommendation, setRecommendation] = useState({ students: [{ studentName: '', studentId: '' }], reason: '' });
  const workloadTarget = Number(enhancements.rankWorkloadHours?.[profile?.supervisorRank || 'Assistant Professor'] ?? enhancements.workload?.[profile?.id]?.targetHours ?? 40);
  const savedWorkload = enhancements.workload?.[profile?.id] || defaultWorkload;
  const workload = { ...defaultWorkload, ...savedWorkload, gp1Students: Math.max(0, (workloadTarget - Number(savedWorkload.courseLoad || 0) - Number(savedWorkload.gp2Students || 0) * 0.5) / 0.25) };
  const totalLoad = Number(workload.courseLoad || 0) + Number(workload.gp2Students || 0) * 0.5 + Number(workload.gp1Students || 0) * 0.25;
  const isOverloaded = totalLoad > workloadTarget + 1;
  const pendingCount = evaluationTeams.filter((team) => team.status === 'Pending').length;
  const completedCount = evaluationTeams.filter((team) => team.status === 'Submitted').length;
  const committees = enhancements.committees || [];
  const meetings = (enhancements.meetings || []).filter((item) => item.supervisorId === profile?.id && !item.cancelled);
  const assignedCommitteeItems = useMemo(() => committees
    .filter((committee) => committee.memberIds?.includes(profile?.id))
    .flatMap((committee) => (committee.teamIds || []).map((teamId) => ({
      committee,
      team: allTeams.find((item) => item.id === teamId),
    })))
    .filter((item) => item.team), [committees, allTeams, profile?.id]);

  const getAverage = (committee, teamId) => {
    const memberIds = committee.memberIds || [];
    const submitted = memberIds.map((id) => getCommitteeScore(enhancements.discussionScores, teamId, id));
    if (!memberIds.length || submitted.some((score) => score === undefined || score === null || score === '')) return null;
    return submitted.reduce((sum, score) => sum + Number(score), 0) / memberIds.length;
  };

  const saveMeeting = () => {
    if (!meeting.title.trim() || !meeting.date || !meeting.time) return alert('Enter the meeting title, date and time.');
    if (!meeting.teamId) return alert('Select the team for this meeting.');
    if (meeting.type === 'Online Meeting' && !/^https?:\/\//i.test(meeting.link.trim())) return alert('Enter a valid online meeting URL beginning with http:// or https://.');
    if (meeting.type === 'On-Campus Meeting' && !meeting.location.trim()) return alert('Enter the on-campus meeting location.');
    const selectedTeam = supervisedTeams.find((team) => String(team.id) === String(meeting.teamId));
    if (!selectedTeam) return alert('The selected team is not assigned to your account.');
    onSaveMeeting?.({ ...meeting, id: editingMeetingId || undefined, supervisorId: profile.id, teamIds: [selectedTeam.id], teamName: selectedTeam.name, cancelled: false });
    setMeeting({ title: '', date: '', time: '', type: 'On-Campus Meeting', location: profile?.officeLocation || '', link: '', notes: '', teamId: supervisedTeams[0]?.id || '' });
    setEditingMeetingId(null);
  };

  const editMeeting = (item) => {
    setMeeting({ ...item, teamId: item.teamId || item.teamIds?.[0] || supervisedTeams[0]?.id || '', location: item.location || profile?.officeLocation || '' });
    setEditingMeetingId(item.id);
  };

  const submitDiscussion = (teamId) => {
    const raw = discussionDraft[teamId] ?? getCommitteeScore(enhancements.discussionScores, teamId, profile.id) ?? '';
    const score = Number(raw);
    if (raw === '' || !Number.isFinite(score) || score < 0 || score > 40) return alert('Enter a Discussion Team score between 0 and 40.');
    onSaveDiscussionScore?.(teamId, score);
    setDiscussionDraft((current) => ({ ...current, [teamId]: String(score) }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">Supervisor Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">Manage supervised teams, workload, meetings and committee evaluations.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2"><label className="text-xs font-semibold text-slate-600">Supervisor account (demo)</label><Select value={profile?.id || ''} onChange={(event) => onSupervisorChange?.(event.target.value)}>{supervisors.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</Select><Pill tone="blue">{profile?.name || 'Supervisor'}</Pill></div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="My Supervised Teams" value={supervisedTeams.length} detail="Teams assigned to you" />
        <MetricCard label="My Team Evaluations" value={evaluationTeams.length} detail="Evaluation out of 60" />
        <MetricCard label="Pending Evaluations" value={pendingCount} detail="My Team score pending" />
        <MetricCard label="Completed Evaluations" value={completedCount} detail="My Team score submitted" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <h2 className="font-bold text-navy">My Teams</h2>
          <p className="mt-1 text-sm text-slate-500">View your assigned graduation teams.</p>
          <Button className="mt-4" onClick={() => setPage('My Teams')}>Open My Teams</Button>
        </Card>
        <Card className="p-5">
          <h2 className="font-bold text-navy">My Evaluation</h2>
          <p className="mt-1 text-sm text-slate-500">Evaluate your supervised teams out of 60.</p>
          <Button className="mt-4" onClick={() => setPage('Evaluations')}>Open My Evaluation</Button>
        </Card>
      </div>

      <Card className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold text-navy">My Workload</h2><Pill tone="blue">{profile?.supervisorRank || 'Assistant Professor'} · {workloadTarget} hours</Pill></div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Course Load (hours)"><Input type="number" min="0" value={workload.courseLoad ?? 0} onChange={(e) => onSaveWorkload?.(profile.id, { ...workload, courseLoad: Math.max(0, Number(e.target.value)) })} /></Field>
          <Field label="GP2 Students (people)"><Input type="number" min="0" value={workload.gp2Students ?? 0} onChange={(e) => onSaveWorkload?.(profile.id, { ...workload, gp2Students: Math.max(0, Number(e.target.value)) })} /></Field>
          <Field label="GP1 Students (calculated)"><Input type="number" value={workload.gp1Students.toFixed(2)} readOnly /></Field>
        </div>
        <p className="text-xs text-slate-500">GP1 = (Rank workload − Course load − (GP2 students × 0.5)) ÷ 0.25</p>
        <div className="rounded-lg bg-slate-50 p-3 text-sm">
          <p className="font-bold">Total Load: {totalLoad.toFixed(1)} hours</p>
          <p className={isOverloaded ? 'font-bold text-red-600' : totalLoad < workloadTarget - 1 ? 'font-semibold text-amber-700' : 'font-semibold text-green-700'}>{isOverloaded ? 'Above workload range' : totalLoad < workloadTarget - 1 ? 'Below workload range' : 'Within workload range'}</p>
          <p className="text-xs text-slate-500">Target range: {workloadTarget - 1}–{workloadTarget + 1} hours.</p>
        </div>
        <Button onClick={() => onSaveWorkload?.(profile.id, workload)}>Save Workload</Button>
      </Card>

      <Card className="space-y-4 p-5">
        <h2 className="font-bold text-navy">Recommend a Student to Admin</h2>
        <p className="text-sm text-slate-500">Recommendations are submitted with high priority for administrative review.</p>
        <div className="space-y-3">
          {recommendation.students.map((student, index) => <div key={index} className="grid gap-3 rounded-lg border p-3 sm:grid-cols-[1fr_1fr_auto]">
            <Field label={`Student ${index + 1} Name`}><Input value={student.studentName} onChange={e=>setRecommendation(current=>({...current,students:current.students.map((item,i)=>i===index?{...item,studentName:e.target.value}:item)}))} /></Field>
            <Field label="Student ID"><Input value={student.studentId} onChange={e=>setRecommendation(current=>({...current,students:current.students.map((item,i)=>i===index?{...item,studentId:e.target.value}:item)}))} /></Field>
            <div className="flex items-end"><Button kind="outline" disabled={recommendation.students.length===1} onClick={()=>setRecommendation(current=>({...current,students:current.students.filter((_,i)=>i!==index)}))}>Remove</Button></div>
          </div>)}
          <Button kind="outline" onClick={()=>setRecommendation(current=>({...current,students:[...current.students,{studentName:'',studentId:''}]}))}>Add Another Student</Button>
          <Field label="Recommendation / Reason"><Input value={recommendation.reason} onChange={e=>setRecommendation({...recommendation,reason:e.target.value})} /></Field>
        </div>
        <Button onClick={()=>{if(!recommendation.students.length||recommendation.students.some(student=>!student.studentName.trim()||!student.studentId.trim()))return alert('Enter a name and ID for every student.');onSubmitRecommendation?.(recommendation);setRecommendation({students:[{studentName:'',studentId:''}],reason:''});}}>Send High-Priority Recommendation</Button>
        <div className="space-y-2">{(enhancements.recommendations||[]).filter(item=>item.supervisorId===profile?.id).map(item=><div key={item.id} className="rounded-lg border p-3 text-sm"><b>{(item.students||[{studentName:item.studentName,studentId:item.studentId}]).map(student=>`${student.studentName} · ${student.studentId}`).join(', ')}</b><p>{item.reason}</p><p className="text-xs font-semibold text-amber-700">High Priority · {item.status}</p></div>)}</div>
      </Card>

      <Card className="space-y-4 p-5">
        <h2 className="font-bold text-navy">Schedule a Team Meeting</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Team"><Select value={meeting.teamId || ''} onChange={(e) => setMeeting({ ...meeting, teamId: e.target.value })}><option value="">Select team</option>{supervisedTeams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}</Select></Field>
          <Field label="Meeting title"><Input value={meeting.title} onChange={(e) => setMeeting({ ...meeting, title: e.target.value })} /></Field>
          <Field label="Meeting date"><Input type="date" value={meeting.date} onChange={(e) => setMeeting({ ...meeting, date: e.target.value })} /></Field>
          <Field label="Meeting time"><Input type="time" value={meeting.time} onChange={(e) => setMeeting({ ...meeting, time: e.target.value })} /></Field>
          <Field label="Meeting type"><Select value={meeting.type} onChange={(e) => setMeeting({ ...meeting, type: e.target.value, location: e.target.value === 'On-Campus Meeting' ? (profile?.officeLocation || meeting.location) : meeting.location })}><option>On-Campus Meeting</option><option>Online Meeting</option></Select></Field>
          {meeting.type === 'Online Meeting' ? <Field label="Online meeting link"><Input type="url" value={meeting.link} onChange={(e) => setMeeting({ ...meeting, link: e.target.value })} placeholder="https://..." /></Field> : <Field label="Campus location"><Input value={meeting.location} onChange={(e) => setMeeting({ ...meeting, location: e.target.value })} /></Field>}
          <Field label="Notes (optional)"><Input value={meeting.notes} onChange={(e) => setMeeting({ ...meeting, notes: e.target.value })} /></Field>
        </div>
        <div className="flex gap-2"><Button onClick={saveMeeting}>{editingMeetingId ? 'Update Meeting' : 'Schedule Meeting'}</Button>{editingMeetingId && <Button kind="outline" onClick={() => { setEditingMeetingId(null); setMeeting({ title: '', date: '', time: '', type: 'On-Campus Meeting', location: profile?.officeLocation || '', link: '', notes: '', teamId: supervisedTeams[0]?.id || '' }); }}>Cancel Edit</Button>}</div>
        <div className="space-y-2">
          {meetings.map((item) => <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 text-sm"><div><b>{item.title}</b><p>{item.teamName || allTeams.find((team) => team.id === (item.teamId || item.teamIds?.[0]))?.name || 'Team'} · {item.date} · {item.time} · {item.type}</p>{item.type === 'Online Meeting' ? <a href={item.link} target="_blank" rel="noreferrer" className="text-blue-700 underline">Open meeting link</a> : <p>{item.location}</p>}</div><div className="flex gap-2"><Button kind="outline" size="sm" onClick={() => editMeeting(item)}>Edit</Button><Button kind="outline" size="sm" onClick={() => onSaveMeeting?.({ ...item, cancelled: true })}>Cancel</Button></div></div>)}
          {!meetings.length && <p className="text-sm text-slate-500">No meetings scheduled.</p>}
        </div>
      </Card>

      <Card className="space-y-3 p-5">
        <h2 className="font-bold text-navy">My Evaluation Summary</h2>
        {supervisedTeams.map((team) => {
          const evaluation = evaluationTeams.find((item) => item.teamId === team.id);
          const committee = committees.find((item) => item.teamIds?.includes(team.id));
          const average = committee ? getAverage(committee, team.id) : null;
          const submittedCount = committee ? (committee.memberIds || []).filter((id) => getCommitteeScore(enhancements.discussionScores, team.id, id) !== undefined && getCommitteeScore(enhancements.discussionScores, team.id, id) !== null).length : 0;
          return <div key={team.id} className="rounded-lg border p-3"><b>{team.name}</b><p className="mt-1 text-sm">My Team: {evaluation?.status === 'Submitted' ? `${evaluation.score} / 60` : 'Pending'} </p><p className="text-sm">Discussion Team: {average === null ? `Pending (${submittedCount}/${committee?.memberIds?.length || 0} committee scores)` : `${average.toFixed(2)} / 40`}</p><p className="text-sm font-bold">Final: {evaluation?.status === 'Submitted' && average !== null ? `${(Number(evaluation.score) + average).toFixed(2)} / 100` : 'Pending'}</p></div>;
        })}
        {!supervisedTeams.length && <p className="text-sm text-slate-500">No supervised teams assigned.</p>}
      </Card>

      <Card className="space-y-3 p-5">
        <h2 className="font-bold text-navy">Committee Responsibilities</h2>
        {assignedCommitteeItems.map(({ committee, team }) => {
          const average = getAverage(committee, team.id);
          const myScore = getCommitteeScore(enhancements.discussionScores, team.id, profile.id);
          const submission = (enhancements.submissions || []).find((item) => item.teamId === team.id);
          return <div key={`${committee.id}-${team.id}`} className="space-y-2 rounded-lg border p-3">
            <b>{team.name}</b><p className="text-xs text-slate-500">{committee.name} · Discussion date: {committee.discussionDate}</p>
            <p className="text-sm">Committee average: {average === null ? `Awaiting all members (${(committee.memberIds || []).filter((id) => getCommitteeScore(enhancements.discussionScores, team.id, id) !== undefined && getCommitteeScore(enhancements.discussionScores, team.id, id) !== null).length}/${committee.memberIds?.length || 0})` : `${average.toFixed(2)} / 40`}</p>
            <Field label="Your Discussion Team score (0–40)"><Input type="number" min="0" max="40" step="0.5" value={discussionDraft[team.id] ?? myScore ?? ''} onChange={(e) => setDiscussionDraft((current) => ({ ...current, [team.id]: e.target.value }))} /></Field>
            <Button onClick={() => submitDiscussion(team.id)}>Submit Discussion Score</Button>
            {submission ? <a className="block text-sm text-blue-700 underline" href={submission.dataUrl} download={submission.fileName}>Download team ZIP: {submission.fileName}</a> : <p className="text-xs text-slate-500">Team ZIP has not been submitted yet.</p>}
          </div>;
        })}
        {!assignedCommitteeItems.length && <p className="text-sm text-slate-500">No committee assignments.</p>}
      </Card>

      <Card className="space-y-3 p-5">
        <h2 className="font-bold text-navy">Assigned Team Submissions</h2>
        {(enhancements.submissions || []).filter((submission) => supervisedTeams.some((team) => team.id === submission.teamId) || assignedCommitteeItems.some(({ team }) => team.id === submission.teamId)).map((submission) => <div key={submission.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 text-sm"><div><b>{allTeams.find((team) => team.id === submission.teamId)?.name || submission.teamId}</b><p>{submission.fileName} · {new Date(submission.submittedAt).toLocaleString()}</p></div><a className="text-blue-700 underline" href={submission.dataUrl} download={submission.fileName}>Download ZIP</a></div>)}
        {!(enhancements.submissions || []).some((submission) => supervisedTeams.some((team) => team.id === submission.teamId) || assignedCommitteeItems.some(({ team }) => team.id === submission.teamId)) && <p className="text-sm text-slate-500">No team ZIP submissions available.</p>}
      </Card>
    </div>
  );
}
