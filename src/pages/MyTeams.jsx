import React, { useState } from 'react';
import { Button, Card, Pill } from '../components/ui/index.jsx';
import SupervisorTeamDetailsModal from '../components/shared/SupervisorTeamDetailsModal.jsx';

export default function MyTeams({ teams = [] }) {
  const [activeTeam, setActiveTeam] = useState(null);
  const [defaultTab, setDefaultTab] = useState('description');

  const openTeam = (team, tab) => {
    setActiveTeam(team);
    setDefaultTab(tab);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">My Teams</h1>
          <p className="mt-1 text-sm text-slate-500">
            View teams assigned to your supervisor profile, their projects, and their members.
          </p>
        </div>
        <Pill tone="blue">Supervised Workload: {teams.length} / 4 Teams</Pill>
      </div>

      {teams.length ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {teams.map((team) => (
            <Card key={team.id} className="flex h-full flex-col justify-between p-5">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Pill tone="gray">Team {team.id}</Pill>
                  <Pill tone="blue">{team.domain}</Pill>
                </div>
                <h2 className="mt-3 text-lg font-bold text-navy">{team.name}</h2>
                <p className="mt-2 text-sm leading-5 text-slate-500">{team.description}</p>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {team.tags.map((tag) => <Pill key={tag} tone="gray">{tag}</Pill>)}
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <span className="text-xs font-semibold text-slate-600">
                  {team.members.length}/{team.size} Team Members
                </span>
                <div className="flex flex-wrap gap-2">
                  <Button kind="outline" onClick={() => openTeam(team, 'members')}>
                    Members
                  </Button>
                  <Button onClick={() => openTeam(team, 'description')}>
                    View Team Details
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-8 text-center text-sm text-slate-500">
          No teams are currently assigned to your supervisor profile.
        </Card>
      )}

      {activeTeam && (
        <SupervisorTeamDetailsModal
          team={activeTeam}
          defaultTab={defaultTab}
          onClose={() => setActiveTeam(null)}
        />
      )}
    </div>
  );
}
