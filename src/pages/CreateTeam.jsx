import React, { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';

import {
  Button,
  Card,
  Field,
  Input,
  Radio,
  Select,
  Textarea,
} from '../components/ui/index.jsx';

// Available team visibility options
const visibilityOptions = ['Public', 'Private', 'Invite Only'];

export default function CreateTeam({ onCreate, profile, people = [], maxTeamSize = 4 }) {

  // Team Form State
  const [name, setName] = useState('AI Healthcare Team');

  const [domain, setDomain] = useState(
    'Artificial Intelligence'
  );

  const [description, setDescription] = useState(
    'A graduation project focused on applying AI in the healthcare field.'
  );

  const [visibility, setVisibility] = useState('Public');

  const [status, setStatus] = useState('Request Only');
  const [studentSearch, setStudentSearch] = useState('');
  const [invitedStudents, setInvitedStudents] = useState([]);
  const availableStudents = useMemo(() => people.filter((person) => person.id !== profile?.id && !invitedStudents.some((item) => item.id === person.id) && `${person.name} ${person.email || ''} ${person.major || ''}`.toLowerCase().includes(studentSearch.trim().toLowerCase())), [people, profile?.id, invitedStudents, studentSearch]);

  // Handle Team Creation
  const handleCreateTeam = () => {
    const teamData = {
      name,
      domain,
      description,
      visibility,
      size: Number(maxTeamSize) || 4,
      status,
      joinMode: status === 'Request Only' ? 'Request Only' : 'Closed',
      invites: invitedStudents.map((student) => student.id),
      leader: profile?.name || 'Student',
    };

    onCreate(teamData);
  };

  return (
    <div className="mx-auto max-w-3xl">

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-navy">
          Create a Team
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Set up your team. You will automatically become its leader.
        </p>
      </div>

      {/* Team Creation Form */}
      <Card className="mt-5 space-y-5 p-6">

        {/* Team Name */}
        <Field label="Team Name">
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>

        {/* Project Domain */}
        <Field label="Project Domain">
          <Input
            value={domain}
            onChange={(event) => setDomain(event.target.value)}
            placeholder="Describe your project domain..."
          />
        </Field>

        {/* Team Leader */}
        <Field label="Team Leader">
          <Input
            value={`${profile?.name || 'Student'} (You)`}
            readOnly
          />
        </Field>

        {/* Student Invitations */}
        <Field label="Would you like to invite students?">
          <Input value={studentSearch} disabled={status === 'Full'} onChange={(event) => setStudentSearch(event.target.value)} placeholder={status === 'Full' ? 'Full teams cannot invite additional students' : 'Search students by name, email, or major...'} />
          {studentSearch.trim() && <div className="mt-2 max-h-48 overflow-y-auto rounded-lg border border-slate-200">
            {availableStudents.length ? availableStudents.map((student) => <button type="button" key={student.id} onClick={() => { setInvitedStudents((current) => [...current, student]); setStudentSearch(''); }} className="flex w-full items-center justify-between border-b px-3 py-2 text-left text-sm last:border-0 hover:bg-slate-50"><span><b>{student.name}</b><span className="block text-xs text-slate-500">{student.email || student.major || 'Student'}</span></span><span className="font-semibold text-blue-700">Request</span></button>) : <p className="p-3 text-xs text-slate-500">No students found.</p>}
          </div>}
          {!!invitedStudents.length && <div className="mt-2 flex flex-wrap gap-2">{invitedStudents.map((student) => <span key={student.id} className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-800">{student.name}<button type="button" className="ml-2" aria-label={`Remove ${student.name}`} onClick={() => setInvitedStudents((current) => current.filter((item) => item.id !== student.id))}>×</button></span>)}</div>}
        </Field>

        <Field label="Team Status">
          <div className="flex flex-wrap gap-5">{['Full', 'Request Only'].map((option) => <label key={option} className="flex items-center gap-2 text-sm"><Radio name="teamStatus" value={option} checked={status === option} onChange={() => { setStatus(option); if (option === 'Full') { setInvitedStudents([]); setStudentSearch(''); } }} />{option}</label>)}</div>
        </Field>

        {/* Team Visibility */}
        <Field label="Team Visibility">
          <div className="flex flex-wrap gap-5">

            {visibilityOptions.map((option) => (
              <label
                key={option}
                className="flex items-center gap-2 text-sm"
              >
                <Radio
                  name="teamVisibility"
                  value={option}
                  checked={visibility === option}
                  onChange={() => setVisibility(option)}
                />

                {option}
              </label>
            ))}

          </div>
        </Field>

        {/* Team Description */}
        <Field label="Team Description">
          <Textarea
            rows="4"
            value={description}
            onChange={(event) =>
              setDescription(event.target.value)
            }
          />
        </Field>

        {/* Create Team Button */}
        <div className="flex justify-end">
          <Button onClick={handleCreateTeam}>
            <Plus size={15} />
            Create Team
          </Button>
        </div>

      </Card>

    </div>
  );
}
