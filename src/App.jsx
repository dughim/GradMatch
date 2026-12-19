import React, { useEffect, useMemo, useState } from 'react';
import AppLayout from './components/layout/AppLayout.jsx';
import {
  currentStudentId,
  initialEvaluationTeams,
  initialPeople,
  initialSupervisorProfile,
  initialSupervisors,
  initialTeams,
} from './data/demoData.js';
import AdminDashboard from './pages/AdminDashboard.jsx';
import Analytics from './pages/Analytics.jsx';
import CreateTeam from './pages/CreateTeam.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Evaluations from './pages/Evaluations.jsx';
import FindTeammates from './pages/FindTeammates.jsx';
import FindTeams from './pages/FindTeams.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import MyRequests from './pages/MyRequests.jsx';
import MySchedule from './pages/MySchedule.jsx';
import MyTeam from './pages/MyTeam.jsx';
import MyTeams from './pages/MyTeams.jsx';
import Profile from './pages/Profile.jsx';
import ProfileWizard from './pages/ProfileWizard.jsx';
import ProjectIdeas from './pages/ProjectIdeas.jsx';
import Recommendations from './pages/Recommendations.jsx';
import Register from './pages/Register.jsx';
import Settings from './pages/Settings.jsx';
import SupervisorRequests from './pages/SupervisorRequests.jsx';
import Students from './pages/Students.jsx';
import Supervisors from './pages/Supervisors.jsx';
import SupervisorDashboard from './pages/SupervisorDashboard.jsx';
import SupervisorEvaluations from './pages/SupervisorEvaluations.jsx';
import SupervisorProfile from './pages/SupervisorProfile.jsx';
import SupervisorProfileWizard from './pages/SupervisorProfileWizard.jsx';
import TeamDetails from './pages/TeamDetails.jsx';
import Teams from './pages/Teams.jsx';
import { rankSupervisorsForTeam } from './data/supervisorMatching.js';
import { normalizeStudentSkills } from './data/studentSkills.js';

const clonePeople = () => initialPeople.map((person) => ({
  ...person,
  skills: normalizeStudentSkills(person.skills),
  interests: [...person.interests],
}));

const cloneTeams = () => initialTeams.map((team) => ({
  ...team,
  tags: [...team.tags],
  members: team.members.map((member) => ({ ...member, skills: normalizeStudentSkills(member.skills) })),
}));

const individualRubricKeys = ['a1', 'a2', 'a3', 'a4', 'a5'];
const blankStudentRubric = () => Object.fromEntries(individualRubricKeys.map((key) => [key, '']));
const blankRubricsForMembers = (members = []) => Object.fromEntries(
  members.map((member) => [member.id, blankStudentRubric()]),
);

function ensureEvaluationForAssignment(
  evaluations,
  teamId,
  supervisorId,
  members = [],
) {
  const matchingEvaluations = evaluations.filter(
    (evaluation) => evaluation.teamId === teamId
      && evaluation.supervisorId === supervisorId,
  );

  if (matchingEvaluations.length > 0) {
    const retainedEvaluation = matchingEvaluations.find(
      (evaluation) => evaluation.status === 'Submitted',
    ) || matchingEvaluations[0];
    return evaluations
      .filter((evaluation) => evaluation.teamId !== teamId
        || evaluation.supervisorId !== supervisorId
        || evaluation.id === retainedEvaluation.id)
      .map((evaluation) => evaluation.id === retainedEvaluation.id
        ? {
          ...evaluation,
          studentRubrics: {
            ...blankRubricsForMembers(members),
            ...(evaluation.studentRubrics || {}),
          },
        }
        : evaluation);
  }

  const highestNumericId = evaluations.reduce((highest, evaluation) => {
    const match = /^EV-(\d+)$/.exec(String(evaluation.id));
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 0);

  return [
    ...evaluations,
    {
      id: `EV-${highestNumericId + 1}`,
      teamId,
      supervisorId,
      status: 'Pending',
      score: null,
      rubric: { a1: 0, a2: 0, a3: 0, a4: 0, a5: 0 },
      studentScores: {},
      studentRubrics: blankRubricsForMembers(members),
      feedback: '',
    },
  ];
}

export default function App() {
  const [page, setPage] = useState('Landing');
  const [role, setRole] = useState('Student');
  const [enhancements, setEnhancements] = useState(() => {
    const defaults = {
      minTeamSize: 2,
      maxTeamSize: 4,
      deadline: '',
      startDate: '',
      supervisorAssignmentDeadline: '',
      rankWorkloadHours: {},
      committees: [],
      meetings: [],
      workload: {},
      committeeScores: {},
      recommendations: [],
    };
    try {
      return { ...defaults, ...JSON.parse(localStorage.getItem('gradmatch-enhancements-v2') || '{}') };
    } catch {
      return defaults;
    }
  });
  const [submissions, setSubmissions] = useState([]);
  useEffect(() => {
    try {
      const { submissions: _ignored, ...settings } = enhancements;
      localStorage.setItem('gradmatch-enhancements-v2', JSON.stringify(settings));
    } catch (error) {
      console.warn('GradMatch settings could not be saved to browser storage.', error);
    }
  }, [enhancements]);
  const [people, setPeople] = useState(clonePeople);
  const [teams, setTeams] = useState(cloneTeams);
  const [supervisors, setSupervisors] = useState(() =>
    initialSupervisors.map((supervisor) => ({ ...supervisor })),
  );
  const [requests, setRequests] = useState([]);
  const [teamRequests, setTeamRequests] = useState([]);
  const [supervisorRequests, setSupervisorRequests] = useState([]);
  const [evaluationTeams, setEvaluationTeams] = useState(() =>
    initialEvaluationTeams.map((evaluation) => {
      const team = initialTeams.find((item) => item.id === evaluation.teamId);
      return {
        ...evaluation,
        rubric: { ...evaluation.rubric },
        studentRubrics: {
          ...blankRubricsForMembers(team?.members || []),
          ...(evaluation.studentRubrics || {}),
        },
        studentScores: { ...(evaluation.studentScores || {}) },
      };
    }),
  );
  const [activityLog, setActivityLog] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState(() =>
    initialTeams.find((team) =>
      team.members.some((member) => member.id === currentStudentId),
    )?.id ?? initialTeams[0]?.id,
  );

  const currentStudent = people.find((person) => person.id === currentStudentId);
  const currentSupervisor = supervisors.find(
    (supervisor) => supervisor.id === initialSupervisorProfile.id,
  ) || supervisors[0];

  const teamsWithSupervisor = useMemo(() => teams.map((team) => ({
    ...team,
    supervisor: supervisors.find((supervisor) => supervisor.id === team.supervisorId) || null,
    assignedSupervisors: supervisors.filter((supervisor) =>
      (team.supervisorIds || (team.supervisorId ? [team.supervisorId] : [])).includes(supervisor.id)),
  })), [teams, supervisors]);

  const supervisedTeams = teamsWithSupervisor.filter(
    (team) => (team.supervisorIds || (team.supervisorId ? [team.supervisorId] : [])).includes(currentSupervisor?.id),
  );

  const activeEvaluationTeams = evaluationTeams.filter((evaluation) =>
    teamsWithSupervisor.some((team) =>
      team.id === evaluation.teamId
        && (team.supervisorIds || (team.supervisorId ? [team.supervisorId] : [])).includes(evaluation.supervisorId),
    ),
  );

  const supervisorEvaluations = activeEvaluationTeams
    .filter((evaluation) => evaluation.supervisorId === currentSupervisor?.id)
    .map((evaluation) => {
      const team = teamsWithSupervisor.find((item) => item.id === evaluation.teamId);
      return {
        ...evaluation,
        teamName: team?.name || 'Team record unavailable',
        projectTitle: team?.domain || '',
        primarySupervisor: team?.supervisor?.name || currentSupervisor?.name || 'Unassigned',
        abstract: team?.description || '',
        members: team?.members.map((member) => `${member.name}${member.role === 'Team Leader' ? ' (Leader)' : ''}`) || [],
        memberRecords: team?.members.map((member) => ({ id: member.id, name: member.name })) || [],
      };
    });

  function recordActivity(message) {
    setActivityLog((current) => [
      { id: `${Date.now()}-${Math.random()}`, message, timestamp: new Date().toISOString() },
      ...current,
    ].slice(0, 8));
  }

  function updateStudent(studentId, changes) {
    const existing = people.find((person) => person.id === studentId);
    if (!existing) return;
    const updatedStudent = {
      ...existing,
      ...changes,
      skills: Array.isArray(changes.skills) ? normalizeStudentSkills(changes.skills) : normalizeStudentSkills(existing.skills),
      interests: Array.isArray(changes.interests) ? changes.interests : existing.interests,
    };
    setPeople((currentPeople) => currentPeople.map((person) => person.id === studentId ? updatedStudent : person));
    setTeams((currentTeams) => currentTeams.map((team) => ({
      ...team,
      members: team.members.map((member) => member.id === studentId
        ? { ...updatedStudent, role: member.role }
        : member),
    })));
    recordActivity(`${updatedStudent.name}'s student record was updated.`);
  }

  function createTeam(teamData) {
    const student = people.find((person) => person.id === currentStudentId);
    const size = Number(teamData.size) || Number(enhancements.maxTeamSize) || 4;
    if (!student || teams.some((team) => team.members.some((member) => member.id === currentStudentId))) return;
    if (size < Number(enhancements.minTeamSize || 2) || size > Number(enhancements.maxTeamSize || 4)) return;
    const newTeam = {
      id: `team-${Date.now()}`,
      ...teamData,
      members: [{ ...student, role: 'Team Leader' }],
      size,
      status: teamData.status === 'Not Recruiting' ? 'Not Recruiting' : 'Recruiting Members',
      tags: [teamData.domain.split(' ')[0], 'Student Project'],
      supervisorId: null,
      supervisorIds: [],
      joinMode: teamData.joinMode || (teamData.visibility === 'Public' ? 'Direct Join' : teamData.visibility === 'Invite Only' ? 'Request Only' : 'Closed'),
    };
    setTeams((currentTeams) => [newTeam, ...currentTeams]);
    const invitations = (teamData.invites || []).map((studentId) => people.find((person) => person.id === studentId))
      .filter((invitee) => invitee && !teams.some((team) => team.members.some((member) => member.id === invitee.id)))
      .map((invitee) => ({
        id: `team-invite-${Date.now()}-${invitee.id}`,
        teamId: newTeam.id,
        studentId: invitee.id,
        requesterId: currentStudentId,
        type: 'Invitation',
        status: 'Pending',
        createdAt: new Date().toISOString(),
      }));
    if (invitations.length) setTeamRequests((current) => [...invitations, ...current]);
    setSelectedTeamId(newTeam.id);
    setPage('My Team');
    recordActivity(`${teamData.name} was created by ${student.name}.`);
  }

  function joinPublicTeam(teamId) {
    const student = people.find((person) => person.id === currentStudentId);
    const targetTeam = teams.find((team) => team.id === teamId);
    if (!student || teams.some((team) => team.id !== teamId && team.members.some((member) => member.id === currentStudentId))) return;
    if (targetTeam?.joinMode === 'Request Only' || targetTeam?.joinMode === 'Closed') return;
    setTeams((currentTeams) => currentTeams.map((team) => {
      if (team.id !== teamId || team.visibility !== 'Public') return team;
      const members = Array.isArray(team.members) ? team.members : [];
      const alreadyMember = members.some((member) => member.id === currentStudentId);
      if (
        alreadyMember
        || team.status !== 'Recruiting Members'
        || members.length >= team.size
      ) return team;
      const nextMembers = [...members, { ...student, role: 'Member' }];
      const status = nextMembers.length >= team.size ? 'Full' : team.status;
      return { ...team, members: nextMembers, status };
    }));
    setSelectedTeamId(teamId);
    recordActivity(`${student?.name || 'A student'} joined ${teams.find((team) => team.id === teamId)?.name || 'a public team'}.`);
  }

  function requestToJoinTeam(teamId) {
    const team = teams.find((item) => item.id === teamId);
    if (
      !team
      || !(team.visibility === 'Invite Only' || team.joinMode === 'Request Only')
      || team.status !== 'Recruiting Members'
      || team.members.length >= team.size
      || team.members.some((member) => member.id === currentStudentId)
      || teams.some((item) => item.id !== teamId && item.members.some((member) => member.id === currentStudentId))
    ) return;
    const existingRequest = teamRequests.some((request) => request && typeof request === 'object'
      && request.teamId === teamId && request.studentId === currentStudentId && request.status === 'Pending');
    if (existingRequest) return;
    setTeamRequests((currentRequests) => [{
      id: `team-request-${Date.now()}`,
      teamId,
      studentId: currentStudentId,
      requesterId: currentStudentId,
      type: 'Join Request',
      status: 'Pending',
      createdAt: new Date().toISOString(),
    }, ...currentRequests.filter((item) => typeof item !== 'string')]);
    recordActivity(`${currentStudent?.name || 'A student'} requested to join ${team.name}.`);
  }

  function decideTeamJoinRequest(requestId, decision) {
    const request = teamRequests.find((item) => item && typeof item === 'object' && item.id === requestId);
    const team = teams.find((item) => item.id === request?.teamId);
    if (!request || request.status !== 'Pending' || !team) return;

    const isInvitation = request.type === 'Invitation';
    const isLeader = team.members.some((member) => member.id === currentStudentId && member.role === 'Team Leader');
    const actingStudentCanAcceptInvite = isInvitation && request.studentId === currentStudentId;
    if (isInvitation ? !actingStudentCanAcceptInvite : !isLeader) return;

    if (decision === 'Accepted') {
      const invitee = people.find((person) => person.id === request.studentId);
      const alreadyOnAnotherTeam = teams.some((item) => item.id !== team.id
        && item.members.some((member) => member.id === request.studentId));
      if (!invitee || alreadyOnAnotherTeam || team.members.length >= Number(team.size)
        || team.members.some((member) => member.id === request.studentId)) return;
      const members = [...team.members, { ...invitee, role: 'Member' }];
      updateTeam(team.id, { members, status: members.length >= team.size ? 'Full' : 'Recruiting Members' });
    }
    setTeamRequests((current) => current.map((item) => item?.id === requestId
      ? { ...item, status: decision, decidedAt: new Date().toISOString() }
      : item));
    recordActivity(`${isInvitation ? 'Invitation' : 'Join request'} ${decision.toLowerCase()} for ${team.name}.`);
  }

  function inviteStudentToTeam(teamId, studentId) {
    const team = teams.find((item) => item.id === teamId);
    const isLeader = team?.members.some((member) => member.id === currentStudentId && member.role === 'Team Leader');
    const unavailable = teams.some((item) => item.members.some((member) => member.id === studentId));
    const existingInvite = teamRequests.some((request) => request?.type === 'Invitation'
      && request.teamId === teamId && request.studentId === studentId && request.status === 'Pending');
    if (!team || !isLeader || team.members.length >= team.size || unavailable || existingInvite) return;
    setTeamRequests((current) => [{
      id: `team-invite-${Date.now()}-${studentId}`,
      teamId,
      studentId,
      requesterId: currentStudentId,
      type: 'Invitation',
      status: 'Pending',
      createdAt: new Date().toISOString(),
    }, ...current]);
    recordActivity(`An invitation was sent for ${team.name}.`);
  }

  function updateTeam(teamId, changes) {
    const currentTeam = teams.find((team) => team.id === teamId);
    if (!currentTeam) return;
    const nextSize = Number(changes.size ?? currentTeam.size);
    const nextMembers = changes.members ?? currentTeam.members;
    if (nextSize < Number(enhancements.minTeamSize || 1)
      || nextSize > Number(enhancements.maxTeamSize || 4)
      || nextMembers.length > nextSize) return;
    const memberIds = new Set(nextMembers.map((member) => member.id));
    if (memberIds.size !== nextMembers.length) return;
    const memberAlreadyInAnotherTeam = teams.some((team) => team.id !== teamId
      && team.members.some((member) => memberIds.has(member.id)));
    if (memberAlreadyInAnotherTeam) return;
    const isComplete = nextMembers.length === nextSize;
    const requestedSupervisorId = Object.prototype.hasOwnProperty.call(changes, 'supervisorId')
      ? changes.supervisorId
      : currentTeam.supervisorId;
    const requestedSupervisorIds = Object.prototype.hasOwnProperty.call(changes, 'supervisorIds')
      ? [...new Set(changes.supervisorIds)].filter((id) => supervisors.some((supervisor) => supervisor.id === id))
      : (requestedSupervisorId ? [requestedSupervisorId] : (currentTeam.supervisorIds || []));
    const nextSupervisorIds = isComplete ? requestedSupervisorIds : [];
    const nextSupervisorId = nextSupervisorIds[0] || null;
    setTeams((currentTeams) => currentTeams.map((team) => {
      if (team.id !== teamId) return team;
      let status = changes.status ?? team.status;
      if (nextMembers.length >= nextSize) status = 'Full';
      else if (status === 'Full') status = 'Recruiting Members';
      return {
        ...team,
        ...changes,
        supervisorId: nextSupervisorId,
        supervisorIds: nextSupervisorIds,
        size: nextSize,
        members: nextMembers,
        status,
      };
    }));
    if ((currentTeam.supervisorIds || (currentTeam.supervisorId ? [currentTeam.supervisorId] : [])).length && !nextSupervisorIds.length) {
      setSupervisorRequests((currentRequests) => currentRequests.map((request) =>
        request.teamId === teamId && request.status === 'Assigned'
          ? { ...request, status: 'Pending', assignedSupervisorId: null }
          : request,
      ));
    }
    recordActivity(`${changes.name || currentTeam.name} was updated.`);
  }

  function leaveTeam(teamId) {
    const team = teams.find((item) => item.id === teamId);
    if (!team || !team.members.some((member) => member.id === currentStudentId)) return;
    const teamWillBeIncomplete = team.members.length - 1 < Number(team.size);
    setTeams((currentTeams) => currentTeams.map((item) => {
      if (item.id !== teamId) return item;
      let members = item.members.filter((member) => member.id !== currentStudentId);
      if (!members.some((member) => member.role === 'Team Leader') && members.length) {
        members = members.map((member, index) => ({ ...member, role: index === 0 ? 'Team Leader' : 'Member' }));
      }
      return {
        ...item,
        members,
        status: item.status === 'Full' && members.length < item.size ? 'Recruiting Members' : item.status,
        supervisorId: members.length === Number(item.size) ? item.supervisorId : null,
        supervisorIds: members.length === Number(item.size) ? (item.supervisorIds || (item.supervisorId ? [item.supervisorId] : [])) : [],
      };
    }));
    if ((team.supervisorIds || (team.supervisorId ? [team.supervisorId] : [])).length && teamWillBeIncomplete) {
      setSupervisorRequests((currentRequests) => currentRequests.map((request) =>
        request.teamId === teamId && request.status === 'Assigned'
          ? { ...request, status: 'Pending', assignedSupervisorId: null }
          : request,
      ));
    }
    recordActivity(`${currentStudent?.name || 'A student'} left ${team.name}.`);
  }

  function assignSupervisor(teamId, supervisorId) {
    assignSupervisors(teamId, supervisorId ? [supervisorId] : []);
  }

  function assignSupervisors(teamId, supervisorIds) {
    const team = teams.find((item) => item.id === teamId);
    if (!team) return;
    if (enhancements.supervisorAssignmentDeadline
      && Date.now() > new Date(enhancements.supervisorAssignmentDeadline).getTime()) return;
    const isComplete = team.size > 0 && team.members.length === Number(team.size);
    const nextSupervisorIds = [...new Set(supervisorIds || [])]
      .filter((id) => supervisors.some((supervisor) => supervisor.id === id));
    if (!isComplete && nextSupervisorIds.length) return;
    const previousIds = team.supervisorIds || (team.supervisorId ? [team.supervisorId] : []);
    if (JSON.stringify([...previousIds].sort()) === JSON.stringify([...nextSupervisorIds].sort())) {
      nextSupervisorIds.forEach((supervisorId) => setEvaluationTeams((current) =>
        ensureEvaluationForAssignment(current, teamId, supervisorId, team.members)));
      return;
    }

    setTeams((current) => current.map((item) => item.id === teamId
      ? { ...item, supervisorId: nextSupervisorIds[0] || null, supervisorIds: nextSupervisorIds }
      : item));
    nextSupervisorIds.forEach((supervisorId) => setEvaluationTeams((current) =>
      ensureEvaluationForAssignment(current, teamId, supervisorId, team.members)));

    if (nextSupervisorIds.length) {
      setSupervisorRequests((current) => current.map((request) =>
        request.teamId === teamId && ['Pending', 'Assigned'].includes(request.status)
          ? { ...request, status: 'Assigned', assignedSupervisorId: nextSupervisorIds[0] }
          : request));
    } else {
      setSupervisorRequests((current) => current.map((request) =>
        request.teamId === teamId && request.status === 'Assigned'
          ? { ...request, status: 'Pending', assignedSupervisorId: null }
          : request));
    }
    const assignedNames = nextSupervisorIds.map((id) => supervisors.find((item) => item.id === id)?.name).filter(Boolean);
    recordActivity(assignedNames.length
      ? `${assignedNames.join(', ')} ${assignedNames.length === 1 ? 'was' : 'were'} assigned to ${team.name}.`
      : `Supervisor assignments were removed from ${team.name}.`);
  }

  function submitSupervisorRequest(teamId, preferredSupervisorIds) {
    const team = teams.find((item) => item.id === teamId);
    const requesterIsLeader = team?.members.some((member) =>
      member.id === currentStudentId && member.role === 'Team Leader',
    );
    const isComplete = team && team.size > 0 && team.members.length === Number(team.size);
    const hasPendingRequest = supervisorRequests.some((request) =>
      request.teamId === teamId && request.status === 'Pending',
    );
    const uniquePreferences = [...new Set(preferredSupervisorIds)].filter((id) =>
      supervisors.some((supervisor) => supervisor.id === id),
    ).slice(0, 3);

    if (
      !team || !requesterIsLeader || !isComplete || team.supervisorId
      || (team.supervisorIds || []).length > 0
      || hasPendingRequest || uniquePreferences.length === 0
    ) return;

    const rankedMatches = rankSupervisorsForTeam(team, supervisors, teams);
    const preferredMatches = uniquePreferences.map((supervisorId) => {
      const match = rankedMatches.find((item) => item.supervisor.id === supervisorId);
      return {
        supervisorId,
        matchPercentage: match?.matchPercentage ?? 0,
        explanation: match?.explanation ?? '',
      };
    });
    const request = {
      id: `supervisor-request-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      teamId,
      requestedByStudentId: currentStudentId,
      preferredSupervisorIds: uniquePreferences,
      preferredMatches,
      status: 'Pending',
      createdAt: new Date().toISOString(),
      assignedSupervisorId: null,
      adminNotes: '',
    };

    setSupervisorRequests((currentRequests) => [request, ...currentRequests]);
    recordActivity(`${team.name} submitted a ranked supervisor request.`);
  }

  function approveSupervisorRequest(requestId, supervisorId) {
    const request = supervisorRequests.find((item) => item.id === requestId);
    const team = teams.find((item) => item.id === request?.teamId);
    if (
      !request || request.status !== 'Pending' || !team || team.supervisorId
      || team.members.length !== Number(team.size)
      || (team.supervisorIds || []).length > 0
      || !supervisors.some((item) => item.id === supervisorId)
    ) return;

    assignSupervisor(team.id, supervisorId);
    setSupervisorRequests((currentRequests) => currentRequests.map((item) =>
      item.id === requestId
        ? { ...item, status: 'Assigned', assignedSupervisorId: supervisorId }
        : item,
    ));
  }

  function rejectSupervisorRequest(requestId, adminNotes = '') {
    const request = supervisorRequests.find((item) => item.id === requestId);
    if (!request || request.status !== 'Pending') return;
    setSupervisorRequests((currentRequests) => currentRequests.map((item) =>
      item.id === requestId
        ? { ...item, status: 'Rejected', adminNotes }
        : item,
    ));
    recordActivity(`Supervisor request for ${teams.find((team) => team.id === request.teamId)?.name || 'a team'} was rejected.`);
  }

  function updateSupervisor(supervisorId, changes) {
    setSupervisors((current) => current.map((supervisor) => supervisor.id === supervisorId
      ? { ...supervisor, ...changes }
      : supervisor));
    recordActivity(`${changes.name || currentSupervisor?.name || 'Supervisor'}'s profile was updated.`);
  }

  function submitEvaluation(evaluationId, evaluation) {
    const evaluationRecord = evaluationTeams.find((team) => team.id === evaluationId);
    const assignedTeam = teams.find((team) => team.id === evaluationRecord?.teamId);
    if (
      !evaluationRecord
      || evaluationRecord.status === 'Submitted'
      || evaluationRecord.supervisorId !== currentSupervisor?.id
      || !(assignedTeam?.supervisorIds || (assignedTeam?.supervisorId ? [assignedTeam.supervisorId] : [])).includes(evaluationRecord.supervisorId)
    ) return;

    const criteria = [['a1', 18], ['a2', 15], ['a3', 12], ['a4', 9], ['a5', 6]];
    const members = assignedTeam.members || [];
    const isValid = members.length > 0 && members.every((member) =>
      criteria.every(([key, maximum]) => {
        const score = Number(evaluation.studentRubrics?.[member.id]?.[key]);
        return Number.isFinite(score) && score >= 0 && score <= maximum;
      }));
    if (!isValid) return;
    const studentScores = Object.fromEntries(members.map((member) => [
      member.id,
      criteria.reduce((sum, [key]) => sum + Number(evaluation.studentRubrics[member.id][key]), 0),
    ]));
    const score = Object.values(studentScores).reduce((sum, value) => sum + value, 0) / members.length;

    setEvaluationTeams((currentTeams) => currentTeams.map((team) => team.id === evaluationId
      ? { ...team, ...evaluation, score: Math.round(score * 100) / 100, studentScores, status: 'Submitted', submittedAt: new Date().toISOString() }
      : team));
    recordActivity('A project evaluation was submitted.');
  }

  function patchEnhancements(patch) {
    setEnhancements((current) => ({ ...current, ...patch }));
  }

  function saveWorkload(supervisorId, values) {
    if (!supervisors.some((item) => item.id === supervisorId)) return;
    const courseLoad = Math.max(0, Number(values.courseLoad) || 0);
    const gp2Students = Math.max(0, Number(values.gp2Students) || 0);
    patchEnhancements({ workload: {
      ...enhancements.workload,
      [supervisorId]: { ...values, courseLoad, gp2Students },
    } });
    recordActivity('Supervisor workload was updated.');
  }

  function submitSupervisorRecommendation(payload) {
    const students = (payload.students || [])
      .map((entry) => people.find((person) => String(person.id) === String(entry.studentId)))
      .filter(Boolean)
      .map((person) => ({ studentId: person.id, studentName: person.name }));
    if (!students.length || !payload.reason?.trim()) return false;
    const recommendation = {
      id: `recommendation-${Date.now()}`,
      students,
      reason: payload.reason.trim(),
      supervisorId: currentSupervisor?.id,
      supervisorName: currentSupervisor?.name || 'Supervisor',
      status: 'Pending',
      priority: 'High',
      createdAt: new Date().toISOString(),
    };
    patchEnhancements({ recommendations: [recommendation, ...(enhancements.recommendations || [])] });
    recordActivity(`High-priority recommendation submitted for ${students.length} student(s).`);
    return true;
  }

  function decideSupervisorRecommendation(id, status) {
    if (!['Approved', 'Rejected'].includes(status)) return;
    patchEnhancements({ recommendations: (enhancements.recommendations || []).map((item) =>
      item.id === id && item.status === 'Pending'
        ? { ...item, status, decidedAt: new Date().toISOString() }
        : item) });
  }

  function saveCommittee(committee) {
    const memberIds = [...new Set((committee.memberIds || [])
      .filter((id) => supervisors.some((item) => item.id === id)))];
    const teamIds = [...new Set((committee.teamIds || [])
      .filter((id) => teams.some((item) => item.id === id)))];
    if (!committee.name?.trim() || !committee.discussionDate || !memberIds.length || !teamIds.length) return;
    const next = {
      ...committee,
      id: committee.id || `committee-${Date.now()}`,
      name: committee.name.trim(),
      memberIds,
      teamIds,
      published: true,
    };
    patchEnhancements({ committees: [...(enhancements.committees || []).filter((item) => item.id !== next.id), next] });
    recordActivity(`Committee ${next.name} was published for ${teamIds.length} team(s).`);
  }

  function saveMeeting(meeting) {
    const teamId = meeting.teamId || meeting.teamIds?.[0];
    const team = teams.find((item) => String(item.id) === String(teamId));
    if (!meeting.title?.trim() || !meeting.date || !meeting.time || !team) return;
    const next = {
      ...meeting,
      id: meeting.id || `meeting-${Date.now()}`,
      teamId: team.id,
      teamIds: [team.id],
      teamName: team.name,
    };
    patchEnhancements({ meetings: [...(enhancements.meetings || []).filter((item) => item.id !== next.id), next] });
    recordActivity(`${next.cancelled ? 'Meeting cancelled' : 'Meeting scheduled'}: ${next.title}.`);
  }

  function saveCommitteeScore(committeeId, teamId, studentId, supervisorId, value) {
    const score = Number(value);
    if (!Number.isFinite(score) || score < 0 || score > 40) return false;
    const key = `${committeeId}:${teamId}:${studentId}:${supervisorId}`;
    patchEnhancements({ committeeScores: { ...enhancements.committeeScores, [key]: score } });
    return true;
  }

  function submitFinalProject(teamId, file) {
    const team = teams.find((item) => item.id === teamId);
    const isLeader = team?.members.some((member) => member.id === currentStudentId && member.role === 'Team Leader');
    if (!isLeader) return window.alert('Only the team leader can submit the final ZIP.');
    if (!file || !file.name.toLowerCase().endsWith('.zip')
      || (file.type && !['application/zip', 'application/x-zip-compressed', 'application/octet-stream'].includes(file.type))) {
      return window.alert('Please select a valid ZIP file.');
    }
    if (file.size > 2 * 1024 * 1024) {
      return window.alert('This prototype supports ZIP files up to 2 MB. A server upload service is needed for larger files.');
    }
    const start = enhancements.startDate ? new Date(enhancements.startDate).getTime() : NaN;
    const end = enhancements.deadline ? new Date(enhancements.deadline).getTime() : NaN;
    if (!Number.isFinite(start) || !Number.isFinite(end) || Date.now() < start || Date.now() > end) {
      return window.alert('Submission is available only between the published start date and deadline.');
    }
    const reader = new FileReader();
    reader.onerror = () => window.alert('The ZIP could not be read. Please choose the file again.');
    reader.onload = () => {
      if (typeof reader.result !== 'string') return window.alert('The ZIP could not be stored for this demo session.');
      setSubmissions((current) => [...current.filter((submission) => submission.teamId !== teamId), {
        id: `submission-${Date.now()}`,
        teamId,
        fileName: file.name,
        dataUrl: reader.result,
        submittedAt: new Date().toISOString(),
        status: 'Submitted',
      }]);
      recordActivity(`${team.name} submitted its final ZIP project.`);
    };
    reader.readAsDataURL(file);
  }

  let pageContent;
  if (page === 'Landing') pageContent = <Landing setPage={setPage} />;
  else if (page === 'Login') {
    pageContent = (
      <Login
        setPage={setPage}
        profile={currentStudent}
        onUpdateProfile={(changes) => updateStudent(currentStudentId, changes)}
      />
    );
  } else if (page === 'Register') {
    pageContent = (
      <Register
        setPage={setPage}
        profile={currentStudent}
        onUpdateProfile={(changes) => updateStudent(currentStudentId, changes)}
      />
    );
  }
  else if (page === 'Profile Wizard') {
    pageContent = (
      <ProfileWizard
        profile={currentStudent}
        setPage={setPage}
        onSave={(profile) => {
          updateStudent(currentStudentId, profile);
          setPage('Dashboard');
        }}
      />
    );
  } else if (page === 'Supervisor Profile Wizard') {
    pageContent = (
      <SupervisorProfileWizard
        profile={currentSupervisor}
        onSave={(profile) => {
          updateSupervisor(currentSupervisor.id, profile);
          setPage('Profile');
        }}
      />
    );
  } else if (page === 'Profile') {
    pageContent = role === 'Supervisor'
      ? <SupervisorProfile profile={currentSupervisor} setPage={setPage} />
      : <Profile setPage={setPage} profile={currentStudent} onSave={(profile) => updateStudent(currentStudentId, profile)} />;
  } else if (page === 'Dashboard') {
    pageContent = <Dashboard setPage={setPage} profile={currentStudent} enhancements={enhancements} teams={teamsWithSupervisor} supervisors={supervisors} />;
  } else if (page === 'Find Teammates') {
    pageContent = (
      <FindTeammates
        people={people.filter((person) => person.id !== currentStudentId && person.active !== false)}
        requests={requests}
        setRequests={setRequests}
        teams={teams}
      />
    );
  } else if (page === 'Find Teams') {
    pageContent = (
      <FindTeams
        teams={teamsWithSupervisor}
        onViewTeam={(teamId) => {
          setSelectedTeamId(teamId);
          setPage('Team Details');
        }}
        onJoinTeam={joinPublicTeam}
        onRequestJoin={requestToJoinTeam}
        teamRequests={teamRequests}
      />
    );
  } else if (page === 'My Requests') {
    pageContent = <MyRequests requests={requests} people={people} teams={teams} teamRequests={teamRequests} currentStudentId={currentStudentId} onDecideTeamRequest={decideTeamJoinRequest} />;
  } else if (page === 'Create a Team') pageContent = <CreateTeam onCreate={createTeam} profile={currentStudent} canCreate={!teams.some((team) => team.members.some((member) => member.id === currentStudentId))} people={people.filter((person) => !teams.some((team) => team.members.some((member) => member.id === person.id)))} minTeamSize={enhancements.minTeamSize} maxTeamSize={enhancements.maxTeamSize} />;
  else if (page === 'My Schedule') pageContent = <MySchedule teams={teamsWithSupervisor} supervisors={supervisors} enhancements={enhancements} setPage={setPage} />;
  else if (page === 'My Team') {
    const currentTeam = teams.find((team) =>
      team.members.some((member) => member.id === currentStudentId),
    );
    const latestSupervisorRequest = supervisorRequests
      .filter((request) => request.teamId === currentTeam?.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
    pageContent = currentTeam ? (
      <MyTeam
        teams={teamsWithSupervisor}
        supervisors={supervisors}
        teamId={currentTeam.id}
        supervisorRequest={latestSupervisorRequest}
        onSubmitSupervisorRequest={submitSupervisorRequest}
        onUpdateTeam={updateTeam}
        onLeaveTeam={leaveTeam}
        enhancements={enhancements}
        submissions={submissions}
        people={people}
        onInviteStudent={inviteStudentToTeam}
        onSubmitFinalProject={submitFinalProject}
      />
    ) : <MyTeam teams={teamsWithSupervisor} teamId={null} />;
  } else if (page === 'My Teams') {
    pageContent = <MyTeams teams={supervisedTeams} />;
  } else if (page === 'Team Details') {
    pageContent = <TeamDetails teams={teamsWithSupervisor} teamId={selectedTeamId} />;
  } else if (page === 'Supervisor Dashboard') {
    pageContent = (
      <SupervisorDashboard
        setPage={setPage}
        supervisedTeams={supervisedTeams}
        allTeams={teamsWithSupervisor}
        people={people}
        evaluationTeams={supervisorEvaluations}
        profile={currentSupervisor}
        enhancements={enhancements}
        submissions={submissions}
        onSaveWorkload={saveWorkload}
        onSubmitRecommendation={submitSupervisorRecommendation}
        onSaveMeeting={saveMeeting}
        onSaveCommitteeScore={saveCommitteeScore}
      />
    );
  } else if (page === 'Admin Dashboard') {
    pageContent = (
      <AdminDashboard
        setPage={setPage}
        people={people}
        teams={teamsWithSupervisor}
        supervisors={supervisors}
        requests={requests}
        teamRequests={teamRequests}
        supervisorRequests={supervisorRequests}
        evaluations={activeEvaluationTeams}
        activityLog={activityLog}
        enhancements={enhancements}
        submissions={submissions}
        onEnhancementsChange={patchEnhancements}
        onSaveCommittee={saveCommittee}
        onDecideRecommendation={decideSupervisorRecommendation}
      />
    );
  } else if (page === 'Supervisor Requests') {
    pageContent = (
      <SupervisorRequests
        requests={supervisorRequests}
        teams={teamsWithSupervisor}
        supervisors={supervisors}
        onApprove={approveSupervisorRequest}
        onReject={rejectSupervisorRequest}
      />
    );
  } else if (page === 'Recommendations') pageContent = <Recommendations role={role} />;
  else if (page === 'Project Ideas') pageContent = <ProjectIdeas role={role} />;
  else if (page === 'Evaluations') {
    pageContent = role === 'Supervisor'
      ? <SupervisorEvaluations teams={supervisorEvaluations} onSubmitEvaluation={submitEvaluation} />
      : <Evaluations role={role} teams={teamsWithSupervisor} evaluationTeams={activeEvaluationTeams} enhancements={enhancements} currentStudentId={currentStudentId} />;
  } else if (page === 'Students') {
    pageContent = <Students role={role} people={people} teams={teams} onUpdateStudent={updateStudent} />;
  } else if (page === 'Teams') {
    pageContent = <Teams role={role} teams={teamsWithSupervisor} supervisors={supervisors} enhancements={enhancements} onUpdateTeam={updateTeam} onAssignSupervisor={assignSupervisor} onAssignSupervisors={assignSupervisors} />;
  } else if (page === 'Supervisors') {
    pageContent = <Supervisors role={role} supervisors={supervisors} teams={teamsWithSupervisor} onUpdateSupervisor={updateSupervisor} onAssignSupervisor={assignSupervisor} />;
  } else if (page === 'Analytics') {
    pageContent = <Analytics role={role} people={people} teams={teamsWithSupervisor} supervisors={supervisors} evaluations={activeEvaluationTeams} />;
  } else if (page === 'Settings') {
    pageContent = <Settings role={role} />;
  } else pageContent = <Dashboard setPage={setPage} profile={currentStudent} />;

  const fullWidth = ['Landing', 'Login', 'Register', 'Profile Wizard'].includes(page);
  const pendingEvaluationsCount = supervisorEvaluations.filter(
    (evaluation) => evaluation.status === 'Pending',
  ).length;

  return (
    <AppLayout
      page={page}
      setPage={setPage}
      role={role}
      setRole={setRole}
      fullWidth={fullWidth}
      pendingEvaluationsCount={pendingEvaluationsCount}
      supervisedTeamsCount={supervisedTeams.length}
    >
      {pageContent}
    </AppLayout>
  );
}
