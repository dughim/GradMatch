import React, { useMemo, useState } from 'react';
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
  const [people, setPeople] = useState(clonePeople);
  const [teams, setTeams] = useState(cloneTeams);
  const [supervisors, setSupervisors] = useState(() =>
    initialSupervisors.map((supervisor) => ({ ...supervisor })),
  );
  const [requests, setRequests] = useState([]);
  const [teamRequests, setTeamRequests] = useState([]);
  const [supervisorRequests, setSupervisorRequests] = useState([]);
  const [evaluationTeams, setEvaluationTeams] = useState(() =>
    initialEvaluationTeams.map((evaluation) => ({ ...evaluation, rubric: { ...evaluation.rubric } })),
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
  })), [teams, supervisors]);

  const supervisedTeams = teamsWithSupervisor.filter(
    (team) => team.supervisorId === currentSupervisor?.id,
  );

  const activeEvaluationTeams = evaluationTeams.filter((evaluation) =>
    teamsWithSupervisor.some((team) =>
      team.id === evaluation.teamId
        && team.supervisorId === evaluation.supervisorId,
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
      size: Number(teamData.size) || 4,
      status: 'Recruiting Members',
      tags: [teamData.domain.split(' ')[0], 'Student Project'],
      supervisorId: null,
    };
    setTeams((currentTeams) => [newTeam, ...currentTeams]);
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
      || team.visibility !== 'Invite Only'
      || team.status !== 'Recruiting Members'
      || team.members.length >= team.size
    ) return;
    setTeamRequests((currentRequests) =>
      currentRequests.includes(teamId) ? currentRequests : [...currentRequests, teamId],
    );
    recordActivity(`${currentStudent?.name || 'A student'} requested to join ${team.name}.`);
  }

  function updateTeam(teamId, changes) {
    const currentTeam = teams.find((team) => team.id === teamId);
    if (!currentTeam) return;
    const nextSize = Number(changes.size ?? currentTeam.size);
    const nextMembers = changes.members ?? currentTeam.members;
    if (nextSize <= 0 || nextMembers.length > nextSize) return;
    const isComplete = nextMembers.length === nextSize;
    const requestedSupervisorId = Object.prototype.hasOwnProperty.call(changes, 'supervisorId')
      ? changes.supervisorId
      : currentTeam.supervisorId;
    const nextSupervisorId = isComplete ? requestedSupervisorId : null;
    setTeams((currentTeams) => currentTeams.map((team) => {
      if (team.id !== teamId) return team;
      let status = changes.status ?? team.status;
      if (nextMembers.length >= nextSize) status = 'Full';
      else if (status === 'Full') status = 'Recruiting Members';
      return {
        ...team,
        ...changes,
        supervisorId: nextSupervisorId,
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
      || assignedTeam?.supervisorId !== evaluationRecord.supervisorId
    ) return;

    setEvaluationTeams((currentTeams) => currentTeams.map((team) => team.id === evaluationId
      ? { ...team, ...evaluation, status: 'Submitted' }
      : team));
    recordActivity('A project evaluation was submitted.');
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
    pageContent = <Dashboard setPage={setPage} profile={currentStudent} />;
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
    pageContent = <MyRequests requests={requests} people={people} teams={teams} teamRequests={teamRequests} />;
  } else if (page === 'Create a Team') pageContent = <CreateTeam onCreate={createTeam} profile={currentStudent} />;
  else if (page === 'My Team') {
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
        evaluationTeams={supervisorEvaluations}
        profile={currentSupervisor}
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
      : <Evaluations role={role} />;
  } else if (page === 'Students') {
    pageContent = <Students role={role} people={people} teams={teams} onUpdateStudent={updateStudent} />;
  } else if (page === 'Teams') {
    pageContent = <Teams role={role} teams={teamsWithSupervisor} supervisors={supervisors} onUpdateTeam={updateTeam} onAssignSupervisor={assignSupervisor} />;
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
