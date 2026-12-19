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
import MyTeam from './pages/MyTeam.jsx';
import MySchedule from './pages/MySchedule.jsx';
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

const clonePeople = () => initialPeople.map((person) => ({
  ...person,
  skills: [...person.skills],
  interests: [...person.interests],
}));

const cloneTeams = () => initialTeams.map((team) => ({
  ...team,
  tags: [...team.tags],
  members: team.members.map((member) => ({ ...member })),
}));

function loadSavedState(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch { return fallback; }
}

function ensureEvaluationForAssignment(
  evaluations,
  teamId,
  supervisorId,
  previousSupervisorId = null,
) {
  const matchingEvaluations = evaluations.filter(
    (evaluation) => evaluation.teamId === teamId
      && evaluation.supervisorId === supervisorId,
  );

  if (matchingEvaluations.length > 0) {
    const retainedEvaluation = matchingEvaluations.find(
      (evaluation) => evaluation.status === 'Submitted',
    ) || matchingEvaluations[0];
    return evaluations.filter((evaluation) => {
      const isPreviousPending = previousSupervisorId
        && previousSupervisorId !== supervisorId
        && evaluation.teamId === teamId
        && evaluation.supervisorId === previousSupervisorId
        && evaluation.status === 'Pending';
      if (isPreviousPending) return false;
      return evaluation.teamId !== teamId
        || evaluation.supervisorId !== supervisorId
        || evaluation.id === retainedEvaluation.id;
    });
  }

  if (previousSupervisorId && previousSupervisorId !== supervisorId) {
    const previousPendingEvaluations = evaluations.filter(
      (evaluation) => evaluation.teamId === teamId
        && evaluation.supervisorId === previousSupervisorId
        && evaluation.status === 'Pending',
    );
    if (previousPendingEvaluations.length > 0) {
      const reassignedEvaluation = previousPendingEvaluations[0];
      return evaluations
        .filter((evaluation) =>
          evaluation.teamId !== teamId
            || evaluation.supervisorId !== previousSupervisorId
            || evaluation.status !== 'Pending'
            || evaluation.id === reassignedEvaluation.id,
        )
        .map((evaluation) => evaluation.id === reassignedEvaluation.id
          ? { ...evaluation, supervisorId }
          : evaluation);
    }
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
      rubric: { c1: 0, c2: 0, c3: 0, c4: 0 },
      feedback: '',
    },
  ];
}

export default function App() {
  const [page, setPage] = useState('Landing');
  const [role, setRole] = useState('Student');
  const [activeSupervisorId, setActiveSupervisorId] = useState(initialSupervisorProfile.id);
  const [enhancements, setEnhancements] = useState(() => {
    try { return { minTeamSize: 2, maxTeamSize: 4, deadline: '', startDate: '', supervisorAssignmentDeadline: '', committees: [], meetings: [], submissions: [], workload: {}, discussionScores: {}, supervisorScores: {}, recommendations: [], ...(JSON.parse(localStorage.getItem('gradmatch-enhancements-v2') || '{}')) }; }
    catch { return { minTeamSize: 2, maxTeamSize: 4, deadline: '', startDate: '', supervisorAssignmentDeadline: '', committees: [], meetings: [], submissions: [], workload: {}, discussionScores: {}, supervisorScores: {}, recommendations: [] }; }
  });
  useEffect(() => { try { localStorage.setItem('gradmatch-enhancements-v2', JSON.stringify(enhancements)); } catch (error) { console.warn('Could not persist GradMatch settings', error); } }, [enhancements]);
  useEffect(() => {
    const handleSubmit = (event) => submitFinalProject(event.detail.teamId, event.detail.file);
    window.addEventListener('gradmatch-submit-final', handleSubmit);
    return () => window.removeEventListener('gradmatch-submit-final', handleSubmit);
  });

  const patchEnhancements = (patch) => setEnhancements(current => ({ ...current, ...patch }));

  const [people, setPeople] = useState(() => loadSavedState('gradmatch-people', clonePeople()));
  const [teams, setTeams] = useState(() => loadSavedState('gradmatch-teams', cloneTeams()));
  const [supervisors, setSupervisors] = useState(() =>
    loadSavedState('gradmatch-supervisors', initialSupervisors.map((supervisor) => ({ ...supervisor }))),
  );
  const [requests, setRequests] = useState(() => loadSavedState('gradmatch-requests', []));
  const [teamRequests, setTeamRequests] = useState(() => loadSavedState('gradmatch-team-requests', []));
  const [supervisorRequests, setSupervisorRequests] = useState(() => loadSavedState('gradmatch-supervisor-requests', []));
  const [evaluationTeams, setEvaluationTeams] = useState(() =>
    loadSavedState('gradmatch-evaluations', initialEvaluationTeams.map((evaluation) => ({ ...evaluation, rubric: { ...evaluation.rubric } }))),
  );
  const [activityLog, setActivityLog] = useState(() => loadSavedState('gradmatch-activity', []));
  const [selectedTeamId, setSelectedTeamId] = useState(() =>
    initialTeams.find((team) =>
      team.members.some((member) => member.id === currentStudentId),
    )?.id ?? initialTeams[0]?.id,
  );

  useEffect(() => {
    const entries = [['gradmatch-people',people],['gradmatch-teams',teams],['gradmatch-supervisors',supervisors],['gradmatch-requests',requests],['gradmatch-team-requests',teamRequests],['gradmatch-supervisor-requests',supervisorRequests],['gradmatch-evaluations',evaluationTeams],['gradmatch-activity',activityLog]];
    entries.forEach(([key,value]) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch (error) { console.warn(`Could not persist ${key}`, error); } });
  }, [people,teams,supervisors,requests,teamRequests,supervisorRequests,evaluationTeams,activityLog]);


  const currentStudent = people.find((person) => person.id === currentStudentId);
  const currentSupervisor = supervisors.find(
    (supervisor) => supervisor.id === activeSupervisorId,
  ) || supervisors[0];

  const teamsWithSupervisor = useMemo(() => teams.map((team) => ({
    ...team,
    supervisor: supervisors.find((supervisor) => supervisor.id === team.supervisorId) || null,
    assignedSupervisors: supervisors.filter((supervisor) => (team.supervisorIds || [team.supervisorId]).includes(supervisor.id)),
  })), [teams, supervisors]);

  const supervisedTeams = teamsWithSupervisor.filter(
    (team) => (team.supervisorIds || [team.supervisorId]).includes(currentSupervisor?.id),
  );

  const activeEvaluationTeams = evaluationTeams.filter((evaluation) =>
    teamsWithSupervisor.some((team) =>
      team.id === evaluation.teamId
        && (team.supervisorIds || [team.supervisorId]).includes(evaluation.supervisorId),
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
      skills: Array.isArray(changes.skills) ? changes.skills : existing.skills,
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
    const newTeam = {
      id: `team-${Date.now()}`,
      ...teamData,
      members: [{ ...student, role: 'Team Leader' }],
      size: Number(enhancements.maxTeamSize) || 4,
      status: teamData.status === 'Full' ? 'Full' : 'Request Only',
      tags: [teamData.domain.split(' ')[0], 'Student Project'],
      supervisorId: null,
    };
    setTeams((currentTeams) => [newTeam, ...currentTeams]);
    const invitations = (teamData.invites || []).map((studentId) => ({
      id: `team-invite-${Date.now()}-${studentId}`,
      teamId: newTeam.id,
      studentId,
      studentName: people.find((person) => person.id === studentId)?.name || 'Student',
      requesterId: currentStudentId,
      requesterName: student?.name || 'Team Leader',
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
      || !(team.status === 'Request Only' || team.joinMode === 'Request Only' || team.visibility === 'Invite Only' || team.visibility === 'Public')
      || team.status === 'Full' || team.members.length >= team.size
    ) return;
    setTeamRequests((currentRequests) => currentRequests.some((request) => typeof request === 'string' ? request === teamId : request.teamId === teamId && request.studentId === currentStudentId) ? currentRequests : [{ id: `team-request-${Date.now()}`, teamId, studentId: currentStudentId, studentName: currentStudent?.name || 'Student', status: 'Pending', createdAt: new Date().toISOString() }, ...currentRequests.filter((request) => typeof request !== 'string')]);
    recordActivity(`${currentStudent?.name || 'A student'} requested to join ${team.name}.`);
  }


  function decideTeamJoinRequest(requestId, decision) {
    const request = teamRequests.find((item) => item && typeof item === 'object' && item.id === requestId);
    if (!request) return;
    const team = teams.find((item) => item.id === request.teamId);
    if (request.type === 'Invitation') {
      if (!team || request.studentId !== currentStudentId) return;
      if (decision === 'Approved' && team.status !== 'Full' && team.members.length < Number(team.size) && !team.members.some((member) => member.id === currentStudentId)) {
        const invitedStudent = people.find((person) => person.id === currentStudentId);
        if (invitedStudent) updateTeam(team.id, { members: [...team.members, { ...invitedStudent, role: 'Member' }], status: team.members.length + 1 >= team.size ? 'Full' : team.status });
      }
      setTeamRequests((current) => current.filter((item) => item?.id !== requestId));
      recordActivity(`Team invitation ${decision.toLowerCase()} for ${team.name}.`);
      return;
    }
    const isLeader = team?.members?.some((member) => member.id === currentStudentId && member.role === 'Team Leader');
    if (!team || !isLeader) return;
    if (decision === 'Approved' && team.members.length < Number(team.size)) {
      const student = people.find((person) => person.id === request.studentId);
      if (student && !team.members.some((member) => member.id === student.id)) {
        const nextMembers = [...team.members, { ...student, role: 'Member' }];
        updateTeam(team.id, { members: nextMembers, status: nextMembers.length >= team.size ? 'Full' : 'Recruiting Members' });
      }
    }
    setTeamRequests((current) => current.filter((item) => item?.id !== requestId));
    recordActivity(`Team join request ${decision.toLowerCase()} for ${team.name}.`);
  }

  function inviteStudentToTeam(teamId, studentId) {
    const team = teams.find((item) => item.id === teamId);
    const student = people.find((item) => item.id === studentId);
    const isLeader = team?.members.some((member) => member.id === currentStudentId && member.role === 'Team Leader');
    if (!team || !student || !isLeader || team.members.length >= team.size || team.members.some((member) => member.id === studentId)) return;
    const nextMembers = [...team.members, { ...student, role: 'Member' }];
    updateTeam(teamId, { members: nextMembers, status: nextMembers.length >= team.size ? 'Full' : 'Recruiting Members' });
    recordActivity(`${student.name} was added to ${team.name} by team invitation.`);
  }

  function updateTeam(teamId, changes) {
    const currentTeam = teams.find((team) => team.id === teamId);
    if (!currentTeam) return;
    const nextSize = Number(changes.size ?? currentTeam.size);
    const nextMembers = changes.members ?? currentTeam.members;
    if (nextSize < enhancements.minTeamSize || nextSize > enhancements.maxTeamSize || nextMembers.length > nextSize) return;
    const isComplete = nextMembers.length === nextSize;
    const requestedSupervisorId = Object.prototype.hasOwnProperty.call(changes, 'supervisorId')
      ? changes.supervisorId
      : currentTeam.supervisorId;
    const nextSupervisorId = isComplete ? requestedSupervisorId : null;
    setTeams((currentTeams) => currentTeams.map((team) => {
      if (team.id !== teamId) return team;
      let status = changes.status ?? team.status;
      if (nextMembers.length >= nextSize) status = 'Full';
      else status = status === 'Full' ? 'Full' : 'Request Only';
      return {
        ...team,
        ...changes,
        supervisorId: nextSupervisorId,
        supervisorIds: isComplete ? (changes.supervisorIds ?? team.supervisorIds ?? (nextSupervisorId ? [nextSupervisorId] : [])) : [],
        size: nextSize,
        members: nextMembers,
        status,
      };
    }));
    if (currentTeam.supervisorId && !nextSupervisorId) {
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
    if (team.supervisorId && teamWillBeIncomplete) {
      setSupervisorRequests((currentRequests) => currentRequests.map((request) =>
        request.teamId === teamId && request.status === 'Assigned'
          ? { ...request, status: 'Pending', assignedSupervisorId: null }
          : request,
      ));
    }
    recordActivity(`${currentStudent?.name || 'A student'} left ${team.name}.`);
  }

  function assignSupervisor(teamId, supervisorId) {
    if (enhancements.supervisorAssignmentDeadline && Date.now() > new Date(enhancements.supervisorAssignmentDeadline).getTime()) { alert('The supervisor assignment deadline has passed.'); return; }
    const team = teams.find((item) => item.id === teamId);
    if (!team) return;

    const nextSupervisorId = supervisorId || null;
    const supervisor = nextSupervisorId
      ? supervisors.find((item) => item.id === nextSupervisorId)
      : null;
    const isComplete = team.size > 0
      && team.members.length === Number(team.size);

    if ((nextSupervisorId && !supervisor) || (supervisor && !isComplete)) return;

    if (team.supervisorId === nextSupervisorId) {
      if (supervisor) {
        setEvaluationTeams((currentEvaluations) =>
          ensureEvaluationForAssignment(currentEvaluations, teamId, nextSupervisorId),
        );
      }
      return;
    }

    updateTeam(teamId, { supervisorId: nextSupervisorId });

    if (supervisor) {
      setEvaluationTeams((currentEvaluations) =>
        ensureEvaluationForAssignment(
          currentEvaluations,
          teamId,
          nextSupervisorId,
          team.supervisorId,
        ),
      );
      setSupervisorRequests((currentRequests) => currentRequests.map((request) =>
        request.teamId === teamId
          && ['Pending', 'Assigned'].includes(request.status)
          ? { ...request, status: 'Assigned', assignedSupervisorId: supervisorId }
          : request,
      ));
    }
    recordActivity(supervisor
      ? `${supervisor.name} was assigned to ${team?.name || 'a team'}.`
      : `Supervisor assignment was removed from ${team?.name || 'a team'}.`);
  }

  function assignSupervisors(teamId, supervisorIds) {
    if (enhancements.supervisorAssignmentDeadline && Date.now() > new Date(enhancements.supervisorAssignmentDeadline).getTime()) { alert('The supervisor assignment deadline has passed.'); return; }
    const team = teams.find(item => item.id === teamId);
    const uniqueIds = [...new Set(supervisorIds || [])].filter(id => supervisors.some(s => s.id === id));
    if (!team || (uniqueIds.length && team.members.length !== Number(team.size))) return;
    setTeams(current => current.map(item => item.id === teamId ? { ...item, supervisorId: uniqueIds[0] || null, supervisorIds: uniqueIds } : item));
    setEvaluationTeams(current => uniqueIds.reduce((all, supervisorId) => ensureEvaluationForAssignment(all, teamId, supervisorId), current));
    recordActivity(`${uniqueIds.length} supervisor(s) assigned to ${team.name}.`);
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
      || !(assignedTeam?.supervisorIds || [assignedTeam?.supervisorId]).includes(evaluationRecord.supervisorId)
    ) return;

    setEvaluationTeams((currentTeams) => currentTeams.map((team) => team.id === evaluationId
      ? { ...team, ...evaluation, status: 'Submitted' }
      : team));
    recordActivity('A project evaluation was submitted.');
  }


  function saveWorkload(supervisorId, values) {
    const supervisor = supervisors.find((item) => item.id === supervisorId);
    const rank = supervisor?.supervisorRank || 'Assistant Professor';
    const target = Number(enhancements.rankWorkloadHours?.[rank] ?? 40);
    const courseLoad = Math.max(0, Number(values.courseLoad || 0));
    const gp2Students = Math.max(0, Number(values.gp2Students || 0));
    const gp1Students = Math.max(0, (target - courseLoad - gp2Students * 0.5) / 0.25);
    patchEnhancements({ workload: { ...enhancements.workload, [supervisorId]: { ...values, courseLoad, gp2Students, gp1Students, targetHours: target, gp1Teams: undefined } } });
    recordActivity('Supervisor workload was updated.');
  }
  function submitSupervisorRecommendation(payload) {
    const students = (payload.students || [{ studentName: payload.studentName, studentId: payload.studentId }])
      .filter(student => student?.studentName?.trim() && student?.studentId?.trim())
      .map(student => ({ studentName: student.studentName.trim(), studentId: student.studentId.trim() }));
    if (!students.length) return false;
    const item = { id: `recommendation-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, students, reason: payload.reason?.trim() || '', supervisorId: currentSupervisor?.id, supervisorName: currentSupervisor?.name || 'Supervisor', status: 'Pending', priority: 'High', createdAt: new Date().toISOString() };
    setEnhancements(current => ({ ...current, recommendations: [item, ...(current.recommendations || [])] }));
    recordActivity(`High-priority recommendation submitted for ${students.length} student(s).`);
    return true;
  }
  function decideSupervisorRecommendation(id, status) {
    setEnhancements(current => ({ ...current, recommendations: (current.recommendations || []).map(item => item.id === id ? { ...item, status, decidedAt: new Date().toISOString() } : item) }));
    recordActivity(`Supervisor recommendation ${status.toLowerCase()}.`);
  }
  function saveCommittee(committee) {
    const next = { ...committee, id: committee.id || `committee-${Date.now()}`, published: true, memberIds: [...new Set(committee.memberIds || [])], teamIds: [...new Set(committee.teamIds || [])] };
    patchEnhancements({ committees: [...(enhancements.committees || []).filter((item) => item.id !== next.id && !(item.teamIds || []).some((teamId) => next.teamIds.includes(teamId))), next] });
    recordActivity(`Committee ${next.name} was published for ${next.teamIds.length} team(s).`);
  }
  function saveMeeting(meeting) {
    const next = { ...meeting, id: meeting.id || `meeting-${Date.now()}` };
    patchEnhancements({ meetings: [...(enhancements.meetings || []).filter((item) => item.id !== next.id), next] });
    recordActivity(`${next.cancelled ? 'Meeting cancelled' : 'Meeting scheduled'}: ${next.title}.`);
  }
  function submitFinalProject(teamId, file) {
    const team = teams.find((item) => item.id === teamId);
    const isLeader = team?.members.some((member) => member.id === currentStudentId && member.role === 'Team Leader');
    if (!isLeader) { alert('Only the team leader can submit the final ZIP.'); return; }
    if (!file || !file.name.toLowerCase().endsWith('.zip')) { alert('Please select a ZIP file.'); return; }
    if (file.size > 2 * 1024 * 1024) { alert('This prototype supports ZIP files up to 2 MB because submissions are stored in browser storage. A server upload service is required for larger files.'); return; }
    const start = enhancements.startDate ? new Date(enhancements.startDate).getTime() : 0;
    const end = enhancements.deadline ? new Date(enhancements.deadline).getTime() : 0;
    if (!enhancements.startDate || !enhancements.deadline || Date.now() < start || Date.now() > end) { alert('Submission is available only between the published start date and deadline.'); return; }
    const reader = new FileReader();
    reader.onload = () => setEnhancements((current) => ({ ...current, submissions: [...(current.submissions || []).filter((item) => item.teamId !== teamId), { id: `submission-${Date.now()}`, teamId, fileName: file.name, dataUrl: reader.result, submittedAt: new Date().toISOString(), status: 'Submitted' }] }));
    reader.readAsDataURL(file);
  }
  function saveDiscussionScore(teamId, score) {
    const key = `${teamId}:${role === 'Supervisor' ? currentSupervisor?.id : currentStudentId}`;
    patchEnhancements({ discussionScores: { ...enhancements.discussionScores, [key]: Number(score) } });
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
    pageContent = role === 'Supervisor' ? <SupervisorDashboard setPage={setPage} supervisedTeams={supervisedTeams} allTeams={teamsWithSupervisor} evaluationTeams={supervisorEvaluations} profile={currentSupervisor} supervisors={supervisors} onSupervisorChange={setActiveSupervisorId} enhancements={enhancements} onSaveWorkload={saveWorkload} onSubmitRecommendation={submitSupervisorRecommendation} onSaveMeeting={saveMeeting} onSaveDiscussionScore={saveDiscussionScore} onSubmitFinalProject={submitFinalProject} /> : role === 'Admin' ? <AdminDashboard setPage={setPage} people={people} teams={teamsWithSupervisor} supervisors={supervisors} requests={requests} teamRequests={teamRequests} supervisorRequests={supervisorRequests} evaluations={activeEvaluationTeams} activityLog={activityLog} enhancements={enhancements} onEnhancementsChange={patchEnhancements} onSaveCommittee={saveCommittee} onSaveWorkload={saveWorkload} onDecideRecommendation={decideSupervisorRecommendation} /> : <Dashboard setPage={setPage} profile={currentStudent} enhancements={enhancements} teams={teams} supervisors={supervisors} />;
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
  } else if (page === 'Create a Team') pageContent = <CreateTeam onCreate={createTeam} profile={currentStudent} people={people.filter((person) => person.active !== false)} maxTeamSize={enhancements.maxTeamSize} />;
  else if (page === 'My Schedule') {
    pageContent = <MySchedule teams={teamsWithSupervisor} supervisors={supervisors} enhancements={enhancements} setPage={setPage} />;
  } else if (page === 'My Team') {
    const currentTeam = teams.find((team) => team.id === selectedTeamId);
    const latestSupervisorRequest = supervisorRequests
      .filter((request) => request.teamId === selectedTeamId)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0];
    pageContent = (
      <MyTeam
        teams={teamsWithSupervisor}
        supervisors={supervisors}
        teamId={selectedTeamId}
        supervisorRequest={latestSupervisorRequest}
        onSubmitSupervisorRequest={submitSupervisorRequest}
        onUpdateTeam={updateTeam}
        onLeaveTeam={leaveTeam}
        enhancements={enhancements}
        people={people}
        onInviteStudent={inviteStudentToTeam}
      />
    );
    if (!currentTeam) pageContent = <MyTeam teams={teamsWithSupervisor} teamId={selectedTeamId} />;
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
        evaluationTeams={supervisorEvaluations}
        profile={currentSupervisor}
        supervisors={supervisors}
        onSupervisorChange={setActiveSupervisorId}
        enhancements={enhancements}
        onSaveWorkload={saveWorkload}
        onSubmitRecommendation={submitSupervisorRecommendation}
        onSaveMeeting={saveMeeting}
        onSaveDiscussionScore={saveDiscussionScore}
        onSubmitFinalProject={submitFinalProject}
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
        onEnhancementsChange={patchEnhancements}
        onSaveCommittee={saveCommittee}
        onSaveWorkload={saveWorkload}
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
  } else pageContent = <Dashboard setPage={setPage} profile={currentStudent} enhancements={enhancements} teams={teams} supervisors={supervisors} />;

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
