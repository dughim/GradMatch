import React, { useMemo, useState } from 'react';
import { Edit3 } from 'lucide-react';
import {
  Avatar,
  Button,
  Card,
  Field,
  Input,
  Pill,
  StatusBadge,
  Select,
  Textarea,
} from '../components/ui/index.jsx';
import { currentStudentId } from '../data/demoData.js';
import SupervisorRequestPanel from '../components/shared/SupervisorRequestPanel.jsx';
import { getSkillSummary } from '../data/studentSkills.js';

export default function MyTeam({
  teams = [],
  supervisors = [],
  teamId,
  supervisorRequest,
  onSubmitSupervisorRequest,
  onUpdateTeam,
  onLeaveTeam,
  enhancements = {},
  submissions = [],
  people = [],
  onInviteStudent,
  onSubmitFinalProject,
}) {
  const team = teams.find((item) => item.id === teamId);
  const members = Array.isArray(team?.members) ? team.members : [];
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(null);
  const [studentSearch, setStudentSearch] = useState('');
  const [submissionFile, setSubmissionFile] = useState(null);
  const currentLeader = members.find((member) => member.role === 'Team Leader');
  const memberPair = members.slice(0, 2);
  const teamMemberIds = new Set(members.map((member) => member.id));
  const studentIdsInOtherTeams = new Set(teams
    .filter((item) => item.id !== team?.id)
    .flatMap((item) => item.members.map((member) => member.id)));
  const availableStudents = useMemo(() => people.filter((person) =>
    !teamMemberIds.has(person.id)
    && !studentIdsInOtherTeams.has(person.id)
    && `${person.name} ${person.universityId || ''} ${person.email || ''}`
      .toLowerCase().includes(studentSearch.trim().toLowerCase())),
  [people, teams, team?.id, studentSearch]);
  const submission = submissions.find((item) => item.teamId === team?.id);

  const beginEditing = () => {
    if (editing) {
      setEditing(false);
      setDraft(null);
      return;
    }

    setDraft({
      ...team,
      members: members.map((member) => ({ ...member })),
    });
    setEditing(true);
  };

  const handleTeamChange = (field, value) => {
    setDraft((current) => ({ ...current, [field]: value }));
  };

  const handleLeaderChange = (selectedLeader) => {
    setDraft((current) => ({
      ...current,
      members: current.members.map((member) => ({
        ...member,
        role: member.name === selectedLeader ? 'Team Leader' : 'Member',
      })),
    }));
  };

  const handleSaveChanges = () => {
    onUpdateTeam?.(team.id, draft);
    setEditing(false);
    setDraft(null);
  };

  if (!team) {
    return (
      <Card className="p-8 text-center text-sm text-slate-500">
        No team is selected.
      </Card>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">My Team</h1>
          <p className="mt-1 text-sm text-slate-500">
            Team members, compatibility, and team settings.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {members.some((member) => member.id === currentStudentId) && (
            <Button kind="outline" onClick={() => onLeaveTeam?.(team.id)}>Leave Team</Button>
          )}
          <Button kind="outline" onClick={beginEditing}>
            <Edit3 size={15} />
            {editing ? 'Close Settings' : 'Edit Team Settings'}
          </Button>
        </div>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="p-5 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-bold text-navy">{team.name}</h2>
              <p className="mt-1 text-xs text-slate-500">
                {members.length} / {team.size} members · {team.status}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={team.status} />
              <Pill tone="blue">{team.visibility}</Pill>
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {members.map((member) => (
              <div
                key={member.id}
                className="flex items-center gap-3 rounded-lg border p-3"
              >
                <Avatar name={member.name} />
                <div>
                  <div className="text-sm font-semibold text-navy">
                    {member.name}
                  </div>
                  <div className="text-xs text-slate-500">
                    {member.role || 'Member'}
                  </div>
                      {member.skills?.length > 0 && (
                    <div className="mt-1 text-[10px] text-blue-700">
                      {getSkillSummary(member.skills)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <h3 className="mt-6 font-bold text-navy">Member Matching</h3>
          <p className="mt-1 text-xs text-slate-500">
            Compatibility between current team members
          </p>

          <div className="mt-3 rounded-lg bg-skysoft p-4">
            <div className="flex justify-between gap-3 text-sm">
              <span>
                {memberPair.length === 2
                  ? `${memberPair[0].name} ↔ ${memberPair[1].name}`
                  : 'Add another member to compare compatibility'}
              </span>
              {memberPair.length === 2 && (
                <b className="shrink-0 text-green-700">92% match</b>
              )}
            </div>
            {memberPair.length === 2 && (
              <>
                <div className="mt-2 h-2 rounded-full bg-white">
                  <div className="h-2 w-[92%] rounded-full bg-green-500" />
                </div>
                <p className="mt-2 text-xs text-slate-600">
                  Shared interests and complementary technical skills.
                </p>
              </>
            )}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="font-bold text-navy">Team Overview</h2>
          <p className="mt-3 text-sm">Domain: {team.domain}</p>
          <p className="mt-2 text-sm">Visibility: {team.visibility}</p>
          <p className="mt-2 text-sm">Status: {team.status}</p>
          <p className="mt-2 text-sm">Leader: {currentLeader?.name || 'Not assigned'}</p>
          <p className="mt-2 text-sm">Supervisor: {team.assignedSupervisors?.length ? team.assignedSupervisors.map((supervisor) => supervisor.name).join(', ') : team.supervisor?.name || 'Not assigned'}</p>
        </Card>
      </div>

      <SupervisorRequestPanel
        team={team}
        supervisors={supervisors}
        teams={teams}
        currentStudentId={currentStudentId}
        request={supervisorRequest}
        onSubmit={(preferredSupervisorIds) =>
          onSubmitSupervisorRequest?.(team.id, preferredSupervisorIds)
        }
      />

      <Card className="mt-5 space-y-3 p-5">
        <div>
          <h2 className="font-bold text-navy">Invite Students</h2>
          <p className="mt-1 text-xs text-slate-500">Team leaders can invite students who are not already in a team. Invitees can accept or decline in My Requests.</p>
        </div>
        {currentLeader?.id === currentStudentId && team.members.length < Number(team.size) ? (
          <>
            <Field label="Search students">
              <Input value={studentSearch} onChange={(event) => setStudentSearch(event.target.value)} placeholder="Search by name, university ID, or email..." />
            </Field>
            {!!studentSearch.trim() && <div className="max-h-52 overflow-y-auto rounded-lg border">
              {availableStudents.length ? availableStudents.slice(0, 8).map((student) => (
                <button key={student.id} type="button" onClick={() => { onInviteStudent?.(team.id, student.id); setStudentSearch(''); }} className="flex w-full items-center justify-between border-b px-3 py-2 text-left text-sm last:border-0 hover:bg-slate-50">
                  <span><b className="text-navy">{student.name}</b><span className="block text-xs text-slate-500">{student.universityId} · {student.email}</span></span>
                  <span className="text-xs font-semibold text-blue-700">Send invitation</span>
                </button>
              )) : <p className="p-3 text-sm text-slate-500">No available students found.</p>}
            </div>}
          </>
        ) : <p className="text-sm text-slate-500">Invitations are available to the team leader while the team has capacity.</p>}
      </Card>

      <Card className="mt-5 space-y-3 p-5">
        <h2 className="font-bold text-navy">Final Project ZIP Submission</h2>
        <p className="text-xs text-slate-500">Submission window: {enhancements.startDate || 'Start date not configured'} – {enhancements.deadline || 'Deadline not configured'}. ZIP files are limited to 2 MB for this browser demo.</p>
        {submission ? (
          <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-900">
            <b>{submission.fileName}</b><p className="mt-1 text-xs">Submitted {new Date(submission.submittedAt).toLocaleString()}</p>
          </div>
        ) : (
          <div className="flex flex-wrap items-end gap-3">
            <Field label="Choose ZIP file" className="min-w-0 flex-1">
              <Input type="file" accept=".zip,application/zip" onChange={(event) => setSubmissionFile(event.target.files?.[0] || null)} />
            </Field>
            <Button disabled={!submissionFile || currentLeader?.id !== currentStudentId} onClick={() => { onSubmitFinalProject?.(team.id, submissionFile); setSubmissionFile(null); }}>Submit Final Project</Button>
          </div>
        )}
      </Card>

      {editing && draft && (
        <Card className="mt-5 space-y-4 p-5">
          <h3 className="font-bold text-navy">Team Leader Settings</h3>

          <Field label="Team Name">
            <Input
              value={draft.name}
              onChange={(event) => handleTeamChange('name', event.target.value)}
            />
          </Field>

          <Field label="Description">
            <Textarea
              rows="3"
              value={draft.description || ''}
              onChange={(event) =>
                handleTeamChange('description', event.target.value)
              }
            />
          </Field>

          <Field label="Team Leader">
            <Select
              value={draft.members.find((member) => member.role === 'Team Leader')?.name || ''}
              onChange={(event) => handleLeaderChange(event.target.value)}
            >
              {draft.members.map((member) => (
                <option key={member.id} value={member.name}>
                  {member.name}
                </option>
              ))}
            </Select>
          </Field>

          <Field label="Team Status">
            <Select
              value={draft.status}
              onChange={(event) => handleTeamChange('status', event.target.value)}
            >
              <option>Recruiting Members</option>
              <option>Not Recruiting</option>
              <option>Full</option>
            </Select>
          </Field>

          <Field label="Visibility">
            <Select
              value={draft.visibility}
              onChange={(event) => {
                const visibility = event.target.value;
                setDraft((current) => ({
                  ...current,
                  visibility,
                  joinMode: visibility === 'Invite Only'
                    ? 'Request Only'
                    : visibility === 'Private' && current.joinMode === 'Direct Join'
                      ? 'Closed'
                      : current.joinMode,
                }));
              }}
            >
              <option>Public</option>
              <option>Private</option>
              <option>Invite Only</option>
            </Select>
          </Field>

          <Field label="Join Mode">
            <Select
              value={draft.visibility === 'Invite Only'
                ? 'Request Only'
                : draft.visibility === 'Private' && draft.joinMode === 'Direct Join'
                  ? 'Closed'
                  : draft.joinMode || (draft.visibility === 'Public' ? 'Direct Join' : 'Closed')}
              onChange={(event) => handleTeamChange('joinMode', event.target.value)}
            >
              {(draft.visibility === 'Private' ? ['Request Only', 'Closed'] : draft.visibility === 'Invite Only' ? ['Request Only'] : ['Direct Join', 'Request Only', 'Closed']).map((mode) => <option key={mode}>{mode}</option>)}
            </Select>
          </Field>

          <Button onClick={handleSaveChanges}>Save Changes</Button>
        </Card>
      )}
    </div>
  );
}
