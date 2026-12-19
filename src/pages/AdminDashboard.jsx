import React, { useState } from 'react';
import { Activity, ClipboardCheck, ClipboardList, Users, UsersRound } from 'lucide-react';
import { Button, Card, CardButton, MetricCard, Pill } from '../components/ui/index.jsx';

export default function AdminDashboard({
  setPage,
  people = [],
  teams = [],
  supervisors = [],
  requests = [],
  teamRequests = [],
  supervisorRequests = [],
  evaluations = [],
  activityLog = [],
  enhancements = {},
  onEnhancementsChange,
  onSaveCommittee,
  onSaveWorkload,
  onDecideRecommendation,
}) {
  const [committeeName, setCommitteeName] = useState('');
  const [committeeDate, setCommitteeDate] = useState('');
  const [committeeMemberIds, setCommitteeMemberIds] = useState([]);
  const [committeeTeamIds, setCommitteeTeamIds] = useState([]);
  const studentsWithTeams = new Set(
    teams.flatMap((team) => team.members.map((member) => member.id)),
  );
  const recruitingCount = teams.filter((team) =>
    team.members.length < team.size && team.status === 'Recruiting Members',
  ).length;
  const fullCount = teams.filter((team) =>
    team.status === 'Full' || team.members.length >= team.size,
  ).length;
  const waitingAssignment = teams.filter((team) => !team.supervisorId).length;
  const pendingRequests = requests.length + teamRequests.length
    + supervisorRequests.filter((request) => request.status === 'Pending').length;
  const pendingEvaluations = evaluations.filter(
    (evaluation) => evaluation.status === 'Pending',
  ).length;

  const metrics = [
    ['Registered Students', people.length, 'text-blue-700'],
    ['Supervisors', supervisors.length, 'text-blue-700'],
    ['Graduation Teams', teams.length, 'text-blue-700'],
    ['Students Without Teams', people.filter((person) => !studentsWithTeams.has(person.id)).length, 'text-amber-700'],
    ['Teams Recruiting', recruitingCount, 'text-green-700'],
    ['Teams Full', fullCount, 'text-slate-600'],
    ['Waiting for Supervisor', waitingAssignment, 'text-amber-700'],
    ['Pending Requests', pendingRequests, 'text-amber-700'],
    ['Pending Evaluations', pendingEvaluations, 'text-amber-700'],
  ];

  const currentActivity = activityLog.length ? activityLog : [
    { id: 'seed-1', message: `${teams.length} shared graduation team records are available.` },
    { id: 'seed-2', message: `${teams.filter((team) => team.supervisorId).length} team supervisor assignment(s) are active.` },
    { id: 'seed-3', message: `${pendingEvaluations} evaluation(s) are awaiting review.` },
  ];

  const quickLinks = [
    ['Manage Students', 'Students', Users],
    ['Manage Teams', 'Teams', UsersRound],
    ['Manage Supervisors', 'Supervisors', ClipboardCheck],
    ['Supervisor Requests', 'Supervisor Requests', ClipboardList],
    ['Department Reports', 'Analytics', Activity],
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">Admin Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">
            Monitor student participation, team formation, supervisor assignments, and evaluation progress.
          </p>
        </div>
        <Pill tone="blue">Department Overview</Pill>
      </div>


      <Card className="space-y-4 p-5">
        <div><h2 className="font-bold text-navy">Team Size Configuration</h2><p className="text-xs text-slate-500">Applied when creating and updating teams.</p></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-semibold text-slate-600">Minimum students<input className="mt-1 w-full rounded-lg border p-2 text-sm" type="number" min="1" value={enhancements.minTeamSize ?? 2} onChange={e => onEnhancementsChange?.({minTeamSize: Math.min(Number(enhancements.maxTeamSize ?? 4), Math.max(1, Number(e.target.value)))})}/></label>
          <label className="text-xs font-semibold text-slate-600">Maximum students<input className="mt-1 w-full rounded-lg border p-2 text-sm" type="number" min={enhancements.minTeamSize ?? 2} value={enhancements.maxTeamSize ?? 4} onChange={e => onEnhancementsChange?.({maxTeamSize: Math.max(Number(enhancements.minTeamSize ?? 2), Number(e.target.value))})}/></label>
        </div>
        <div className="border-t pt-4"><h3 className="font-bold text-navy">Supervisor Assignment Deadline</h3><label className="mt-2 block text-xs">Deadline for assigning supervisors<input className="mt-1 w-full rounded-lg border p-2 text-sm sm:max-w-xs" type="datetime-local" value={enhancements.supervisorAssignmentDeadline || ''} onChange={e => onEnhancementsChange?.({supervisorAssignmentDeadline:e.target.value})}/></label><p className="mt-1 text-xs text-slate-500">Supervisor assignments can be changed until this deadline.</p></div>
      <div className="border-t pt-4"><h3 className="font-bold text-navy">Final Submission Window</h3><label className="mt-2 block text-xs">Start date<input className="mt-1 w-full rounded-lg border p-2 text-sm sm:max-w-xs" type="datetime-local" value={enhancements.startDate || ''} onChange={e => onEnhancementsChange?.({startDate:e.target.value})}/></label><label className="mt-2 block text-xs">Deadline<input className="mt-1 w-full rounded-lg border p-2 text-sm sm:max-w-xs" type="datetime-local" value={enhancements.deadline || ''} onChange={e => onEnhancementsChange?.({deadline:e.target.value})}/></label><p className="mt-1 text-xs text-slate-500">Students can submit only within this window.</p></div>
      </Card>
      <Card className="space-y-4 p-5">
        <div><h2 className="font-bold text-navy">Committee Management</h2><p className="text-xs text-slate-500">Assign multiple supervisors and teams, then publish a discussion date.</p></div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-semibold text-slate-600">Committee name<input className="mt-1 w-full rounded-lg border p-2 text-sm" value={committeeName} onChange={e=>setCommitteeName(e.target.value)} placeholder="Committee A"/></label>
          <label className="text-xs font-semibold text-slate-600">Discussion date<input className="mt-1 w-full rounded-lg border p-2 text-sm" type="date" value={committeeDate} onChange={e=>setCommitteeDate(e.target.value)}/></label>
          <label className="text-xs font-semibold text-slate-600">Committee members (Ctrl/Cmd to select multiple)<select multiple className="mt-1 min-h-28 w-full rounded-lg border p-2 text-sm" value={committeeMemberIds} onChange={e=>setCommitteeMemberIds([...e.target.selectedOptions].map(o=>o.value))}>{supervisors.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label>
          <label className="text-xs font-semibold text-slate-600">Assigned teams (Ctrl/Cmd to select multiple)<select multiple className="mt-1 min-h-28 w-full rounded-lg border p-2 text-sm" value={committeeTeamIds} onChange={e=>setCommitteeTeamIds([...e.target.selectedOptions].map(o=>o.value))}>{teams.map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</select></label>
        </div>
        <Button onClick={()=>{if(!committeeName.trim()||!committeeDate||!committeeMemberIds.length||!committeeTeamIds.length){alert('Enter a name, date, members and teams.');return;} onSaveCommittee?.({name:committeeName.trim(),discussionDate:committeeDate,memberIds:committeeMemberIds,teamIds:committeeTeamIds.map((id) => teams.find((team) => String(team.id) === String(id))?.id).filter((id) => id !== undefined)});setCommitteeName('');setCommitteeDate('');setCommitteeMemberIds([]);setCommitteeTeamIds([]);}}>Save & Publish Committee</Button>
        <div className="space-y-2">{(enhancements.committees||[]).map(c=><div key={c.id} className="rounded-lg border p-3 text-sm"><b>{c.name}</b> · {c.discussionDate}<p>Members: {c.memberIds.map(id=>supervisors.find(s=>s.id===id)?.name||id).join(', ')}</p><p>Teams: {c.teamIds.map(id=>teams.find(t=>t.id===id)?.name||id).join(', ')}</p></div>)}</div>
      </Card>
      <Card className="space-y-4 p-5">
        <div><h2 className="font-bold text-navy">Workload Hours by Academic Rank</h2><p className="mt-1 text-xs text-slate-500">Set the total workload hours used to calculate each supervisor’s GP1 student capacity.</p></div>
        <div className="grid gap-3 sm:grid-cols-2">
          {['Professor', 'Associate Professor', 'Assistant Professor', 'Lecturer'].map((rank) => <label key={rank} className="text-xs font-semibold text-slate-600">{rank} (hours)<input type="number" min="0" step="0.5" className="mt-1 w-full rounded-lg border p-2 text-sm" value={enhancements.rankWorkloadHours?.[rank] ?? 40} onChange={(event) => onEnhancementsChange?.({ rankWorkloadHours: { ...(enhancements.rankWorkloadHours || {}), [rank]: Math.max(0, Number(event.target.value)) } })} /></label>)}
        </div>
      </Card>
      <Card className="space-y-3 p-5"><h2 className="font-bold text-navy">Supervisor Workload Overview</h2>
        {supervisors.map(s=>{const w=enhancements.workload?.[s.id]||{courseLoad:0,gp2Students:0};const rank=s.supervisorRank||'Assistant Professor';const target=Number(enhancements.rankWorkloadHours?.[rank]??40);const gp1=Math.max(0,(target-Number(w.courseLoad||0)-Number(w.gp2Students||0)*0.5)/0.25);const total=Number(w.courseLoad||0)+Number(w.gp2Students||0)*0.5+gp1*0.25;return <div key={s.id} className="grid gap-2 border-b pb-3 text-sm sm:grid-cols-[1fr_auto]"><div><b>{s.name}</b><p className="text-xs text-slate-500">{rank} · Target: {target} hours · GP1 capacity: {gp1.toFixed(2)} students</p></div><span className="font-semibold text-navy">{total.toFixed(1)} / {target} hours</span></div>})}
      </Card>
      <Card className="space-y-3 p-5"><h2 className="font-bold text-navy">High-Priority Supervisor Recommendations</h2>
        {(enhancements.recommendations||[]).map(item=><div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 text-sm"><div><b>{(item.students||[{studentName:item.studentName,studentId:item.studentId}]).map(student=>`${student.studentName} · ${student.studentId}`).join(', ')}</b><p>Recommended by {item.supervisorName} · {item.reason||'No reason provided'}</p><p className="text-xs font-bold text-amber-700">High Priority · {item.status}</p></div>{item.status==='Pending'&&<div className="flex gap-2"><Button size="sm" onClick={()=>onDecideRecommendation?.(item.id,'Approved')}>Approve</Button><Button size="sm" kind="outline" onClick={()=>onDecideRecommendation?.(item.id,'Rejected')}>Reject</Button></div>}</div>)}
        {!(enhancements.recommendations||[]).length&&<p className="text-sm text-slate-500">No recommendations submitted.</p>}
      </Card>
      <Card className="space-y-3 p-5"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold text-navy">Evaluation Export</h2><Button onClick={()=>{const rows=[['Team','Student Name','Student ID','Supervisor Score /60','Committee Score /40','Total /100']];teams.forEach(team=>team.members.forEach(member=>{const ev=evaluations.find(x=>x.teamId===team.id&&x.supervisorId===team.supervisorId);const scores=(enhancements.committees||[]).filter(c=>c.teamIds?.includes(team.id)).flatMap(c=>(c.memberIds||[]).map(id=>enhancements.discussionScores?.[`${team.id}:${id}`])).filter(v=>v!==undefined&&v!==null&&v!=='').map(Number);const committee=scores.length?scores.reduce((a,b)=>a+b,0)/scores.length:'';const advisor=ev?.status==='Submitted'&&ev.studentScores?.[member.id]!==undefined&&ev.studentScores?.[member.id]!==null?Number(ev.studentScores[member.id]):'';rows.push([team.name,member.name,member.studentId||member.id,advisor,committee,advisor!==''&&committee!==''?(advisor+committee).toFixed(2):'']);}));const csv='\uFEFF'+rows.map(row=>row.map(v=>'"'+String(v??'').replaceAll('"','""')+'"').join(',')).join('\r\n');const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='GradMatch-Evaluations.csv';a.click();URL.revokeObjectURL(url);}}>Export Excel Sheet (CSV)</Button></div><p className="text-xs text-slate-500">Exports student-level advisor and committee marks in a spreadsheet-compatible CSV file.</p></Card>
      <Card className="space-y-3 p-5"><h2 className="font-bold text-navy">Final Project Submissions</h2><p className="text-xs text-slate-500">Submitted ZIP files across all teams.</p>
        {(enhancements.submissions||[]).map(sub=>{const team=teams.find(t=>t.id===sub.teamId);return <div key={sub.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 text-sm"><div><b>{team?.name||sub.teamId}</b><p>{sub.fileName} · {new Date(sub.submittedAt).toLocaleString()} · {sub.status}</p></div><a className="text-blue-700 underline" href={sub.dataUrl} download={sub.fileName}>Download ZIP</a></div>})}
        {!(enhancements.submissions||[]).length&&<p className="text-sm text-slate-500">No final submissions yet.</p>}
        <div className="border-t pt-3"><h3 className="text-sm font-bold text-navy">Pending Teams</h3>
          {teams.filter(team=>!(enhancements.submissions||[]).some(sub=>sub.teamId===team.id)).map(team=><p key={team.id} className="py-1 text-sm text-slate-600">{team.name} · Pending</p>)}
        </div>
      </Card>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map(([label, value, tone]) => (
          <MetricCard
            key={label}
            label={label}
            value={value}
            detail="From shared GradMatch data"
            detailClassName={tone}
          />
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-3">
        <Card className="p-5 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-bold text-navy">Management Workspaces</h2>
            <span className="text-xs text-slate-500">Open a department workspace</span>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {quickLinks.map(([label, destination, Icon]) => (
              <CardButton
                key={destination}
                onClick={() => setPage(destination)}
                className="flex items-center gap-3 rounded-lg p-4 shadow-none hover:bg-slate-50"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy text-gold">
                  <Icon size={20} />
                </span>
                <span>
                  <span className="block text-sm font-bold text-navy">{label}</span>
                  <span className="mt-1 block text-xs text-slate-500">Open workspace →</span>
                </span>
              </CardButton>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <div className="flex items-center gap-2">
            <Activity size={17} className="text-gold" />
            <h2 className="font-bold text-navy">Recent System Activity</h2>
          </div>
          <div className="mt-4 space-y-3">
            {currentActivity.slice(0, 5).map((item) => (
              <div key={item.id} className="border-l-2 border-gold pl-3">
                <p className="text-xs leading-5 text-slate-700">{item.message}</p>
                {item.timestamp && (
                  <p className="mt-1 text-[10px] text-slate-400">
                    {new Date(item.timestamp).toLocaleString()}
                  </p>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h2 className="font-bold text-navy">Formation overview</h2>
          <p className="mt-1 text-xs text-slate-500">
            {studentsWithTeams.size} of {people.length} students belong to at least one team · {waitingAssignment} team(s) still need a supervisor.
          </p>
        </div>
        <Button kind="outline" onClick={() => setPage('Analytics')}>View Department Reports</Button>
      </Card>
    </div>
  );
}
