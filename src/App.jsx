import React, { useState } from 'react';
import AppLayout from './components/layout/AppLayout.jsx';
import { currentStudent, initialPeople, initialTeams } from './data/demoData.js';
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
import Students from './pages/Students.jsx';
import Supervisors from './pages/Supervisors.jsx';
import SupervisorDashboard from './pages/SupervisorDashboard.jsx';
import TeamDetails from './pages/TeamDetails.jsx';
import Teams from './pages/Teams.jsx';

export default function App() {
  const [page, setPage] = useState('Landing');
  const [role, setRole] = useState('Student');
  const [people] = useState(initialPeople);
  const [teams, setTeams] = useState(initialTeams);
  const [requests, setRequests] = useState([]);
  const [teamRequests, setTeamRequests] = useState([]);
  const [selectedTeamId, setSelectedTeamId] = useState(() =>
    initialTeams.find((team) =>
      team.members.some((member) => member.id === currentStudent.id),
    )?.id ?? initialTeams[0]?.id,
  );

  function createTeam(team) {
    const newTeam = {
        id: Date.now(),
        ...team,
        members: [{ ...currentStudent, role: 'Team Leader' }],
        size: team.size || 4,
        status: 'Recruiting Members',
        tags: [team.domain.split(' ')[0], 'Student Project'],
      };

    setTeams((currentTeams) => [newTeam, ...currentTeams]);
    setSelectedTeamId(newTeam.id);
    setPage('My Team');
  }

  function joinPublicTeam(teamId) {
    setTeams((currentTeams) =>
      currentTeams.map((team) => {
        if (team.id !== teamId || team.visibility !== 'Public') return team;

        const members = Array.isArray(team.members) ? team.members : [];
        const isAlreadyMember = members.some(
          (member) => member.id === currentStudent.id,
        );
        if (isAlreadyMember || team.status === 'Full' || members.length >= team.size) {
          return team;
        }

        const nextMembers = [...members, { ...currentStudent, role: 'Member' }];
        return {
          ...team,
          members: nextMembers,
          status: nextMembers.length >= team.size ? 'Full' : 'Recruiting Members',
        };
      }),
    );
    setSelectedTeamId(teamId);
  }

  function requestToJoinTeam(teamId) {
    const team = teams.find((item) => item.id === teamId);
    if (!team || team.visibility !== 'Invite Only' || team.status === 'Full') return;

    setTeamRequests((currentRequests) =>
      currentRequests.includes(teamId) ? currentRequests : [...currentRequests, teamId],
    );
  }

  function updateTeam(teamId, changes) {
    setTeams((currentTeams) =>
      currentTeams.map((team) =>
        team.id === teamId ? { ...team, ...changes } : team,
      ),
    );
  }

  let pageContent;

  if (page === 'Landing') {
    pageContent = <Landing setPage={setPage} />;
  } else if (page === 'Login') {
    pageContent = <Login setPage={setPage} />;
  } else if (page === 'Register') {
    pageContent = <Register setPage={setPage} />;
  } else if (page === 'Profile Wizard') {
    pageContent = <ProfileWizard setPage={setPage} />;
  } else if (page === 'Profile') {
    pageContent = <Profile setPage={setPage} />;
  } else if (page === 'Dashboard') {
    pageContent = <Dashboard setPage={setPage} />;
  } else if (page === 'Find Teammates') {
    pageContent = (
      <FindTeammates people={people} requests={requests} setRequests={setRequests} />
    );
  } else if (page === 'Find Teams') {
    pageContent = (
      <FindTeams
        teams={teams}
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
    pageContent = (
      <MyRequests
        requests={requests}
        people={people}
        teams={teams}
        teamRequests={teamRequests}
      />
    );
  } else if (page === 'Create a Team') {
    pageContent = <CreateTeam onCreate={createTeam} />;
  } else if (page === 'My Team') {
    pageContent = (
      <MyTeam
        teams={teams}
        teamId={selectedTeamId}
        onUpdateTeam={updateTeam}
      />
    );
  } else if (page === 'My Teams') {
    pageContent = <MyTeams role={role} />;
  } else if (page === 'Team Details') {
    pageContent = <TeamDetails teams={teams} teamId={selectedTeamId} />;
  } else if (page === 'Supervisor Dashboard') {
    pageContent = <SupervisorDashboard setPage={setPage} />;
  } else if (page === 'Admin Dashboard') {
    pageContent = <AdminDashboard setPage={setPage} />;
  } else if (page === 'Recommendations') {
    pageContent = <Recommendations role={role} />;
  } else if (page === 'Project Ideas') {
    pageContent = <ProjectIdeas role={role} />;
  } else if (page === 'Evaluations') {
    pageContent = <Evaluations role={role} />;
  } else if (page === 'Students') {
    pageContent = <Students role={role} />;
  } else if (page === 'Teams') {
    pageContent = <Teams role={role} />;
  } else if (page === 'Supervisors') {
    pageContent = <Supervisors role={role} />;
  } else if (page === 'Analytics') {
    pageContent = <Analytics role={role} />;
  } else if (page === 'Settings') {
    pageContent = <Settings role={role} />;
  } else {
    pageContent = <Dashboard setPage={setPage} />;
  }

  const fullWidth = ['Landing', 'Login', 'Register', 'Profile Wizard'].includes(page);

  return (
    <AppLayout
      page={page}
      setPage={setPage}
      role={role}
      setRole={setRole}
      fullWidth={fullWidth}
    >
      {pageContent}
    </AppLayout>
  );
}
