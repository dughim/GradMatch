import React, { useMemo, useState } from 'react';
import { Card, Pill } from '../components/ui/index.jsx';

export default function Evaluations({ role, teams = [], evaluationTeams = [], enhancements = {}, currentStudentId }) {
  const [section, setSection] = useState('team');
  const myTeams = useMemo(() => teams.filter(team => team.members?.some(member => member.id === currentStudentId)), [teams, currentStudentId]);
  if (role !== 'Student') return <Card className="p-6">Evaluation workspace is available from the relevant supervisor or administrator dashboard.</Card>;
  return <div className="space-y-5">
    <div><h1 className="text-2xl font-extrabold text-navy">My Evaluation</h1><p className="mt-1 text-sm text-slate-500">View your individual evaluation records from supervisors and discussion committees.</p></div>
    <div className="flex flex-wrap gap-2"><button onClick={()=>setSection('team')} className={`rounded-lg px-4 py-2 text-sm font-bold ${section==='team'?'bg-navy text-white':'border bg-white text-navy'}`}>My Team</button><button onClick={()=>setSection('discussion')} className={`rounded-lg px-4 py-2 text-sm font-bold ${section==='discussion'?'bg-navy text-white':'border bg-white text-navy'}`}>My Discussion Team</button></div>
    {section === 'team' ? myTeams.map(team => {
      const supervisors = team.assignedSupervisors?.length ? team.assignedSupervisors : team.supervisor ? [team.supervisor] : [];
      return <Card key={team.id} className="space-y-3 p-5"><div className="flex items-center justify-between"><h2 className="font-bold text-navy">{team.name}</h2><Pill tone="blue">Advisor Evaluation · /60</Pill></div>
        {supervisors.length ? supervisors.map(supervisor => {const record=evaluationTeams.find(item=>item.teamId===team.id&&item.supervisorId===supervisor.id);const individual=record?.studentScores?.[currentStudentId];const criteria=[['a1','Individual Contribution to Project Development',18,'CLO1'],['a2','Project Management and Planning',15,'CLO4'],['a3','Problem Solving and Design Development',12,'CLO1'],['a4','Team Collaboration and Task Allocation',9,'CLO4'],['a5','Attendance and Supervisor Interaction',6,'CLO4']];const detail=record?.studentRubrics?.[currentStudentId];return <div key={supervisor.id} className="space-y-2 rounded-lg border p-3"><div className="flex flex-wrap items-center justify-between gap-3"><div><b>{supervisor.name}</b><p className="text-xs text-slate-500">Advisor Evaluation · Individual student assessment</p></div><b>{individual !== undefined ? `${individual} / 60` : 'Not submitted'}</b></div>{detail&&<div className="grid gap-2 sm:grid-cols-2">{criteria.map(([key,label,max,clo])=><div key={key} className="flex justify-between gap-2 rounded bg-slate-50 p-2 text-xs"><span>{label} <span className="text-slate-400">({clo})</span></span><b>{detail[key] ?? 0}/{max}</b></div>)}</div>}</div>}) : <p className="text-sm text-slate-500">No supervisor assigned yet.</p>}
      </Card>;
    }) : myTeams.map(team => {
      const committees=(enhancements.committees||[]).filter(item=>item.teamIds?.includes(team.id));
      return <Card key={team.id} className="space-y-3 p-5"><div className="flex items-center justify-between"><h2 className="font-bold text-navy">{team.name}</h2><Pill tone="blue">Committee Evaluation</Pill></div>
        {committees.length ? committees.map(committee=><div key={committee.id} className="rounded-lg border p-3"><b>{committee.name}</b><p className="text-xs text-slate-500">Discussion date: {committee.discussionDate || 'Not scheduled'}</p><div className="mt-2 space-y-2">{(committee.memberIds||[]).map(id=>{const supervisor=(team.assignedSupervisors||[]).find(item=>item.id===id);const name=supervisor?.name||id;const score=enhancements.discussionScores?.[`${team.id}:${id}`];return <div key={id} className="flex justify-between gap-3 text-sm"><span>{name}</span><b>{score===undefined?'Not submitted':`${score} / 40`}</b></div>})}</div></div>) : <p className="text-sm text-slate-500">No discussion committee has been assigned.</p>}
      </Card>;
    })}
    {!myTeams.length&&<Card className="p-6 text-sm text-slate-500">You are not currently assigned to a team.</Card>}
  </div>;
}
