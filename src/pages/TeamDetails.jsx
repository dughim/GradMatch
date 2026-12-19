import React, { useState } from 'react';
import { Avatar, Card, Pill, StatusBadge, TabButton } from '../components/ui/index.jsx';

export default function TeamDetails({ teams = [], teamId }) {
  const [activeTab, setActiveTab] = useState('Overview');
  const team = teams.find((item) => item.id === teamId) || teams[0];
  const members = Array.isArray(team?.members) ? team.members : [];
  const tabs = ['Overview', 'Members'];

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
          <h1 className="text-2xl font-extrabold text-navy">{team.name}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {team.domain} · {members.length}/{team.size} Members
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <StatusBadge status={team.status} />
          <Pill tone="blue">{team.visibility}</Pill>
        </div>
      </div>

      <div className="mt-5 flex gap-2 border-b">
        {tabs.map((tab) => (
          <TabButton
            key={tab}
            active={activeTab === tab}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'Members' ? `Members (${members.length})` : tab}
          </TabButton>
        ))}
      </div>

      <Card className="mt-5 p-6">
        {activeTab === 'Overview' ? (
          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <h3 className="font-bold text-navy">Team Information</h3>
              <p className="mt-3 text-sm">Visibility: {team.visibility}</p>
              <p className="mt-2 text-sm">Status: {team.status}</p>
              <p className="mt-2 text-sm">
                Team size: {members.length}/{team.size}
              </p>
              <p className="mt-2 text-sm">Supervisor: {team.assignedSupervisors?.length ? team.assignedSupervisors.map((supervisor) => supervisor.name).join(', ') : team.supervisor?.name || 'Not assigned'}</p>
            </div>

            <div>
              <h3 className="font-bold text-navy">Team Description</h3>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                {team.description}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {members.map((member) => (
              <div
                key={member.id}
                className="flex items-center gap-3 rounded-lg border p-3"
              >
                <Avatar name={member.name} />

                <div className="flex-1">
                  <div className="text-sm font-bold text-navy">
                    {member.name}
                  </div>
                  <div className="text-xs text-slate-500">
                    {member.role || 'Member'}
                  </div>
                </div>

                {typeof member.match === 'number' && (
                  <Pill tone="green">Match {member.match}%</Pill>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
