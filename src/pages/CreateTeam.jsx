import React, { useMemo, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Button, Card, Field, Input, Radio, Select, Textarea } from '../components/ui/index.jsx';

const visibilityOptions = ['Public', 'Private', 'Invite Only'];
const joinModes = ['Direct Join', 'Request Only', 'Closed'];

export default function CreateTeam({ onCreate, profile, people = [], minTeamSize = 2, maxTeamSize = 4, canCreate = true }) {
  const [name, setName] = useState('AI Healthcare Team');
  const [domain, setDomain] = useState('Artificial Intelligence');
  const [description, setDescription] = useState('A graduation project focused on applying AI in the healthcare field.');
  const [visibility, setVisibility] = useState('Public');
  const [joinMode, setJoinMode] = useState('Direct Join');
  const [status, setStatus] = useState('Recruiting Members');
  const [size, setSize] = useState(Number(maxTeamSize) || 4);
  const [studentSearch, setStudentSearch] = useState('');
  const [invitedStudents, setInvitedStudents] = useState([]);

  const availableStudents = useMemo(() => people.filter((person) =>
    person.id !== profile?.id
    && !invitedStudents.some((invited) => invited.id === person.id)
    && `${person.name} ${person.email || ''} ${person.universityId || ''}`
      .toLowerCase().includes(studentSearch.trim().toLowerCase())),
  [people, profile?.id, invitedStudents, studentSearch]);

  const handleCreate = () => {
    if (!canCreate || !name.trim() || !domain.trim() || size < Number(minTeamSize) || size > Number(maxTeamSize)) return;
    onCreate?.({
      name: name.trim(),
      domain: domain.trim(),
      description: description.trim(),
      visibility,
      joinMode: visibility === 'Invite Only'
        ? 'Request Only'
        : visibility === 'Private' && joinMode === 'Direct Join'
          ? 'Closed'
          : joinMode,
      status,
      size: Number(size),
      invites: invitedStudents.map((student) => student.id),
      leader: profile?.name || 'Student',
    });
  };

  return (
    <div className="mx-auto w-full max-w-3xl">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">Create a Team</h1>
        <p className="mt-1 text-sm text-slate-500">Set up your team. You will automatically become its leader.</p>
      </div>

      <Card className="mt-5 space-y-5 p-6">
        {!canCreate && <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">You are already a member of a team. A student can belong to one team at a time.</p>}
        <Field label="Team Name">
          <Input value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field label="Project Domain">
          <Input value={domain} onChange={(event) => setDomain(event.target.value)} placeholder="Describe your project domain..." />
        </Field>
        <Field label={`Team Size (${minTeamSize}–${maxTeamSize} members)`}>
          <Select value={size} onChange={(event) => setSize(Number(event.target.value))}>
            {Array.from({ length: Number(maxTeamSize) - Number(minTeamSize) + 1 }, (_, index) => Number(minTeamSize) + index)
              .map((value) => <option key={value} value={value}>{value} members</option>)}
          </Select>
        </Field>
        <Field label="Team Leader">
          <Input value={`${profile?.name || 'Student'} (You)`} readOnly />
        </Field>
        <Field label="Invite Students">
          <Input value={studentSearch} onChange={(event) => setStudentSearch(event.target.value)} placeholder="Search by name, university ID, or email..." />
          {!!studentSearch.trim() && <div className="mt-2 max-h-48 overflow-y-auto rounded-lg border border-slate-200">
            {availableStudents.length ? availableStudents.slice(0, 8).map((student) => (
              <button key={student.id} type="button" onClick={() => { setInvitedStudents((current) => [...current, student]); setStudentSearch(''); }} className="flex w-full items-center justify-between border-b px-3 py-2 text-left text-sm last:border-0 hover:bg-slate-50">
                <span><b className="text-navy">{student.name}</b><span className="block text-xs text-slate-500">{student.universityId} · {student.email}</span></span>
                <span className="text-xs font-semibold text-blue-700">Invite</span>
              </button>
            )) : <p className="p-3 text-xs text-slate-500">No available students found.</p>}
          </div>}
          {!!invitedStudents.length && <div className="mt-2 flex flex-wrap gap-2">{invitedStudents.map((student) => (
            <span key={student.id} className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800">
              {student.name}
              <button type="button" aria-label={`Remove ${student.name}`} onClick={() => setInvitedStudents((current) => current.filter((item) => item.id !== student.id))}><X size={13} /></button>
            </span>
          ))}</div>}
        </Field>
        <Field label="Team Recruitment Status">
          <div className="flex flex-wrap gap-5">{['Recruiting Members', 'Not Recruiting'].map((option) => (
            <label key={option} className="flex items-center gap-2 text-sm">
              <Radio name="teamRecruitment" value={option} checked={status === option} onChange={() => setStatus(option)} />{option}
            </label>
          ))}</div>
        </Field>
        <Field label="Team Join Mode">
          <Select value={visibility === 'Invite Only' ? 'Request Only' : visibility === 'Private' && joinMode === 'Direct Join' ? 'Closed' : joinMode} disabled={visibility === 'Invite Only'} onChange={(event) => setJoinMode(event.target.value)}>
            {joinModes.filter((mode) => visibility !== 'Private' || mode !== 'Direct Join').map((mode) => <option key={mode}>{mode}</option>)}
          </Select>
          <p className="mt-1 text-xs text-slate-500">Public teams can be joined directly unless set to Request Only. Private teams stay closed unless you choose Request Only. Invite Only teams use requests.</p>
        </Field>
        <Field label="Team Visibility">
          <div className="flex flex-wrap gap-5">{visibilityOptions.map((option) => (
            <label key={option} className="flex items-center gap-2 text-sm">
              <Radio name="teamVisibility" value={option} checked={visibility === option} onChange={() => { setVisibility(option); if (option === 'Invite Only') setJoinMode('Request Only'); else if (option === 'Private' && joinMode === 'Direct Join') setJoinMode('Closed'); }} />{option}
            </label>
          ))}</div>
        </Field>
        <Field label="Team Description">
          <Textarea rows="4" value={description} onChange={(event) => setDescription(event.target.value)} />
        </Field>
        <div className="flex justify-end">
          <Button disabled={!canCreate} onClick={handleCreate}><Plus size={15} />Create Team</Button>
        </div>
      </Card>
    </div>
  );
}
