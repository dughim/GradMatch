import React, { useMemo, useState } from 'react';
import { Button, Card, Field, Input, Pill, Select } from '../ui/index.jsx';

const defaultWorkload = { courseLoad: 0, gp2Students: 0 };

function getWorkload(profile, enhancements) {
  const rank = profile?.supervisorRank || 'Assistant Professor';
  const targetHours = Number(enhancements.rankWorkloadHours?.[rank] ?? 40);
  const saved = enhancements.workload?.[profile?.id] || defaultWorkload;
  const courseLoad = Math.max(0, Number(saved.courseLoad) || 0);
  const gp2Students = Math.max(0, Number(saved.gp2Students) || 0);
  const gp1Students = Math.floor(Math.max(0, (targetHours - courseLoad - gp2Students * 0.5) / 0.25));
  const totalHours = courseLoad + gp2Students * 0.5 + gp1Students * 0.25;
  return { rank, targetHours, courseLoad, gp2Students, gp1Students, totalHours };
}

export default function SupervisorOperations({
  profile,
  people = [],
  supervisedTeams = [],
  allTeams = [],
  enhancements = {},
  submissions = [],
  onSaveWorkload,
  onSubmitRecommendation,
  onSaveMeeting,
  onSaveCommitteeScore,
}) {
  const savedWorkload = getWorkload(profile, enhancements);
  const [workloadDraft, setWorkloadDraft] = useState(savedWorkload);
  const [studentIds, setStudentIds] = useState([]);
  const [recommendationReason, setRecommendationReason] = useState('');
  const [meetingDraft, setMeetingDraft] = useState({ teamId: supervisedTeams[0]?.id || '', title: '', date: '', time: '', type: 'On-Campus Meeting', location: profile?.officeLocation || '', link: '', notes: '' });
  const [editingMeetingId, setEditingMeetingId] = useState(null);
  const [committeeDraft, setCommitteeDraft] = useState({});
  const [notice, setNotice] = useState('');

  const committees = useMemo(() => (enhancements.committees || [])
    .filter((committee) => committee.memberIds?.includes(profile?.id))
    .flatMap((committee) => (committee.teamIds || []).map((teamId) => ({
      committee,
      team: allTeams.find((item) => item.id === teamId),
    })))
    .filter((item) => item.team), [enhancements.committees, allTeams, profile?.id]);
  const meetings = (enhancements.meetings || []).filter((meeting) => meeting.supervisorId === profile?.id && !meeting.cancelled);
  const ownRecommendations = (enhancements.recommendations || []).filter((item) => item.supervisorId === profile?.id);

  const saveWorkload = () => {
    onSaveWorkload?.(profile.id, workloadDraft);
    setNotice('Workload saved.');
  };

  const submitRecommendation = () => {
    if (!studentIds.length || !recommendationReason.trim()) {
      setNotice('Choose at least one student and enter a recommendation reason.');
      return;
    }
    const students = studentIds.map((id) => ({ studentId: id }));
    const saved = onSubmitRecommendation?.({ students, reason: recommendationReason });
    if (saved) {
      setStudentIds([]);
      setRecommendationReason('');
      setNotice('High-priority recommendation submitted to the Department Admin.');
    }
  };

  const saveMeeting = () => {
    const team = supervisedTeams.find((item) => String(item.id) === String(meetingDraft.teamId));
    if (!team || !meetingDraft.title.trim() || !meetingDraft.date || !meetingDraft.time) {
      setNotice('Choose an assigned team and enter the meeting title, date, and time.');
      return;
    }
    if (meetingDraft.type === 'Online Meeting' && !/^https?:\/\//i.test(meetingDraft.link.trim())) {
      setNotice('Enter a valid online meeting URL starting with http:// or https://.');
      return;
    }
    if (meetingDraft.type === 'On-Campus Meeting' && !meetingDraft.location.trim()) {
      setNotice('Enter the on-campus meeting location.');
      return;
    }
    onSaveMeeting?.({ ...meetingDraft, id: editingMeetingId || undefined, supervisorId: profile.id, teamId: team.id, teamIds: [team.id], cancelled: false });
    setEditingMeetingId(null);
    setMeetingDraft({ teamId: supervisedTeams[0]?.id || '', title: '', date: '', time: '', type: 'On-Campus Meeting', location: profile?.officeLocation || '', link: '', notes: '' });
    setNotice('Meeting saved.');
  };

  const startMeetingEdit = (meeting) => {
    setEditingMeetingId(meeting.id);
    setMeetingDraft({ ...meeting, teamId: meeting.teamId || meeting.teamIds?.[0] || '' });
  };

  const saveCommitteeScore = (committee, team, member) => {
    const key = `${committee.id}:${team.id}:${member.id}:${profile.id}`;
    const raw = committeeDraft[key] ?? enhancements.committeeScores?.[key] ?? '';
    const score = Number(raw);
    if (raw === '' || !Number.isFinite(score) || score < 0 || score > 40) {
      setNotice(`${member.name}: enter a committee score from 0 to 40.`);
      return;
    }
    onSaveCommitteeScore?.(committee.id, team.id, member.id, profile.id, score);
    setNotice(`Committee score saved for ${member.name}.`);
  };

  const myTeamIds = new Set([
    ...supervisedTeams.map((team) => team.id),
    ...committees.map(({ team }) => team.id),
  ]);
  const relevantSubmissions = submissions.filter((submission) => myTeamIds.has(submission.teamId));

  return (
    <div className="space-y-5">
      <Card className="space-y-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-bold text-navy">My Workload</h2><p className="mt-1 text-xs text-slate-500">GP1 capacity uses the rank target configured by the department.</p></div><Pill tone="blue">{savedWorkload.rank} · {savedWorkload.targetHours} hours</Pill></div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Course Load (hours)"><Input type="number" min="0" step="0.5" value={workloadDraft.courseLoad ?? 0} onChange={(event) => setWorkloadDraft((current) => ({ ...current, courseLoad: Math.max(0, Number(event.target.value) || 0) }))} /></Field>
          <Field label="GP2 Students"><Input type="number" min="0" step="1" value={workloadDraft.gp2Students ?? 0} onChange={(event) => setWorkloadDraft((current) => ({ ...current, gp2Students: Math.max(0, Number(event.target.value) || 0) }))} /></Field>
          <Field label="GP1 Student Capacity"><Input readOnly value={savedWorkload.gp1Students} /></Field>
        </div>
        <p className="text-xs text-slate-500">GP1 = floor((rank target − course load − GP2 students × 0.5) ÷ 0.25). Assigned project teams: {supervisedTeams.length}.</p>
        <p className="text-sm font-semibold text-navy">Estimated workload: {savedWorkload.totalHours.toFixed(1)} / {savedWorkload.targetHours} hours</p>
        <Button onClick={saveWorkload}>Save Workload</Button>
      </Card>

      <Card className="space-y-4 p-5">
        <div><h2 className="font-bold text-navy">Recommend Students to Admin</h2><p className="mt-1 text-xs text-slate-500">Select existing student records and include a reason. Recommendations are marked high priority for administrative review.</p></div>
        <Field label="Students (select one or more)">
          <select multiple value={studentIds.map(String)} onChange={(event) => setStudentIds([...event.target.selectedOptions].map((option) => people.find((person) => String(person.id) === option.value)?.id).filter((id) => id !== undefined))} className="min-h-32 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100">
            {people.map((person) => <option key={person.id} value={person.id}>{person.name} · {person.universityId}</option>)}
          </select>
        </Field>
        <Field label="Recommendation reason"><textarea rows="3" value={recommendationReason} onChange={(event) => setRecommendationReason(event.target.value)} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-100" placeholder="Describe why this student or group should be reviewed..." /></Field>
        <Button onClick={submitRecommendation}>Send High-Priority Recommendation</Button>
        <div className="space-y-2">{ownRecommendations.map((item) => <div key={item.id} className="rounded-lg border p-3 text-sm"><b className="text-navy">{(item.students || []).map((student) => student.studentName).join(', ')}</b><p>{item.reason}</p><p className="text-xs font-semibold text-amber-700">High priority · {item.status}</p></div>)}</div>
      </Card>

      <Card className="space-y-4 p-5">
        <h2 className="font-bold text-navy">{editingMeetingId ? 'Update a Team Meeting' : 'Schedule a Team Meeting'}</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Assigned team"><Select value={meetingDraft.teamId || ''} onChange={(event) => setMeetingDraft((current) => ({ ...current, teamId: event.target.value }))}><option value="">Select a supervised team</option>{supervisedTeams.map((team) => <option key={team.id} value={team.id}>{team.name}</option>)}</Select></Field>
          <Field label="Meeting title"><Input value={meetingDraft.title} onChange={(event) => setMeetingDraft((current) => ({ ...current, title: event.target.value }))} /></Field>
          <Field label="Meeting date"><Input type="date" value={meetingDraft.date} onChange={(event) => setMeetingDraft((current) => ({ ...current, date: event.target.value }))} /></Field>
          <Field label="Meeting time"><Input type="time" value={meetingDraft.time} onChange={(event) => setMeetingDraft((current) => ({ ...current, time: event.target.value }))} /></Field>
          <Field label="Meeting type"><Select value={meetingDraft.type} onChange={(event) => setMeetingDraft((current) => ({ ...current, type: event.target.value }))}><option>On-Campus Meeting</option><option>Online Meeting</option></Select></Field>
          {meetingDraft.type === 'Online Meeting' ? <Field label="Meeting link"><Input type="url" value={meetingDraft.link} onChange={(event) => setMeetingDraft((current) => ({ ...current, link: event.target.value }))} placeholder="https://..." /></Field> : <Field label="Location"><Input value={meetingDraft.location} onChange={(event) => setMeetingDraft((current) => ({ ...current, location: event.target.value }))} /></Field>}
          <Field label="Notes (optional)"><Input value={meetingDraft.notes} onChange={(event) => setMeetingDraft((current) => ({ ...current, notes: event.target.value }))} /></Field>
        </div>
        <div className="flex gap-2"><Button onClick={saveMeeting}>{editingMeetingId ? 'Update Meeting' : 'Schedule Meeting'}</Button>{editingMeetingId && <Button kind="outline" onClick={() => { setEditingMeetingId(null); setMeetingDraft({ teamId: supervisedTeams[0]?.id || '', title: '', date: '', time: '', type: 'On-Campus Meeting', location: profile?.officeLocation || '', link: '', notes: '' }); }}>Cancel Edit</Button>}</div>
        <div className="space-y-2">{meetings.map((meeting) => <div key={meeting.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 text-sm"><div><b className="text-navy">{meeting.title}</b><p className="text-xs text-slate-500">{meeting.teamName} · {meeting.date} · {meeting.time}</p>{meeting.type === 'Online Meeting' ? <a className="text-xs text-blue-700 underline" href={meeting.link} target="_blank" rel="noreferrer">Open meeting link</a> : <p className="text-xs text-slate-500">{meeting.location}</p>}</div><div className="flex gap-2"><Button kind="outline" size="sm" onClick={() => startMeetingEdit(meeting)}>Edit</Button><Button kind="outline" size="sm" onClick={() => onSaveMeeting?.({ ...meeting, cancelled: true })}>Cancel</Button></div></div>)}{!meetings.length && <p className="text-sm text-slate-500">No meetings scheduled.</p>}</div>
      </Card>

      <Card className="space-y-4 p-5">
        <div><h2 className="font-bold text-navy">Committee Evaluation Assignments</h2><p className="mt-1 text-xs text-slate-500">Score each team member from 0 to 40. Scores remain associated with the committee, team, student, and supervisor.</p></div>
        {committees.map(({ committee, team }) => <div key={`${committee.id}:${team.id}`} className="space-y-3 rounded-lg border p-3">
          <div><b className="text-navy">{team.name}</b><p className="text-xs text-slate-500">{committee.name} · Discussion date: {committee.discussionDate}</p></div>
          {team.members.map((member) => {
            const key = `${committee.id}:${team.id}:${member.id}:${profile.id}`;
            const savedScore = enhancements.committeeScores?.[key];
            return <div key={member.id} className="flex flex-wrap items-end justify-between gap-3 border-t pt-3">
              <div><b className="text-sm text-navy">{member.name}</b><p className="text-xs text-slate-500">Current result: {savedScore === undefined ? 'Not submitted' : `${savedScore} / 40`}</p></div>
              <div className="flex items-end gap-2"><Field label="Score / 40"><Input type="number" min="0" max="40" step="0.5" value={committeeDraft[key] ?? savedScore ?? ''} onChange={(event) => setCommitteeDraft((current) => ({ ...current, [key]: event.target.value }))} /></Field><Button size="sm" onClick={() => saveCommitteeScore(committee, team, member)}>Save</Button></div>
            </div>;
          })}
        </div>)}
        {!committees.length && <p className="text-sm text-slate-500">No committee assignments are linked to this supervisor.</p>}
      </Card>

      <Card className="space-y-3 p-5">
        <h2 className="font-bold text-navy">Assigned Team ZIP Submissions</h2>
        {relevantSubmissions.map((submission) => <div key={submission.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 text-sm"><div><b className="text-navy">{allTeams.find((team) => team.id === submission.teamId)?.name || 'Team'}</b><p>{submission.fileName} · {new Date(submission.submittedAt).toLocaleString()}</p></div><a href={submission.dataUrl} download={submission.fileName} className="text-blue-700 underline">Download ZIP</a></div>)}
        {!relevantSubmissions.length && <p className="text-sm text-slate-500">No team ZIP submissions are available.</p>}
      </Card>
      {notice && <p role="status" className="text-sm text-slate-600">{notice}</p>}
    </div>
  );
}
