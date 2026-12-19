import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Button, IconButton, Pill, TabButton } from '../ui/index.jsx';
import StudentProfileModal from './StudentProfileModal.jsx';
import { getSkillSummary } from '../../data/studentSkills.js';

export default function SupervisorTeamDetailsModal({ team, defaultTab = 'description', onClose }) {
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const status = team.members.length >= team.size ? 'Full' : team.status;

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!team) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy/60 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="supervisor-team-dialog-title"
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 bg-navy px-6 py-4 text-white">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Pill tone="amber">{team.id}</Pill>
              <span className="text-xs font-medium text-blue-100">{team.domain}</span>
            </div>
            <h2 id="supervisor-team-dialog-title" className="mt-1 text-lg font-bold sm:text-xl">
              {team.name}
            </h2>
            <p className="mt-1 text-xs text-blue-100">
              {team.members.length}/{team.size} members · {status} · {team.visibility}
            </p>
          </div>
          <IconButton
            label="Close team details"
            onClick={onClose}
            className="!bg-transparent text-blue-100 hover:!bg-white/10 hover:text-white"
          >
            <X size={20} />
          </IconButton>
        </div>

        <div className="flex gap-5 border-b bg-slate-50 px-6 pt-3 text-sm font-semibold">
          {[
            ['description', 'Team Details'],
            ['members', `Team Members (${team.members.length})`],
          ].map(([tab, label]) => (
            <TabButton
              key={tab}
              active={activeTab === tab}
              onClick={() => setActiveTab(tab)}
              className="!px-0 !py-0 pb-3"
            >
              {label}
            </TabButton>
          ))}
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {activeTab === 'description' ? (
            <>
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Project Domain
                </span>
                <h3 className="mt-1 text-lg font-bold text-navy">{team.domain}</h3>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Project Description
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">
                  {team.description || 'No project description has been provided.'}
                </p>
              </div>
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Project Tags
                </h3>
                <div className="mt-2 flex flex-wrap gap-2">
                  {(team.tags || []).map((tag) => <Pill key={tag}>{tag}</Pill>)}
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-500">Supervisor</div>
                  <p className="mt-1 text-sm font-semibold text-navy">
                    {team.assignedSupervisors?.length ? team.assignedSupervisors.map((supervisor) => supervisor.name).join(', ') : team.supervisor?.name || 'Not assigned'}
                  </p>
                </div>
                <div className="rounded-lg border p-3">
                  <div className="text-[10px] font-bold uppercase text-slate-500">Team Capacity</div>
                  <p className="mt-1 text-sm font-semibold text-navy">
                    {team.members.length} / {team.size}
                  </p>
                </div>
              </div>
            </>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="gm-table">
                <thead>
                  <tr className="border-b bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="px-4 py-3">Student</th>
                    <th className="px-4 py-3">University ID</th>
                    <th className="px-4 py-3">Academic Profile</th>
                    <th className="px-4 py-3">Skills</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Profile</th>
                  </tr>
                </thead>
                <tbody>
                  {team.members.map((member) => (
                    <tr key={member.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-navy">{member.name}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {member.universityId || '—'}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {member.major} · {member.year}<br />GPA {member.gpa || '—'}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {getSkillSummary(member.skills)}
                      </td>
                      <td className="px-4 py-3">
                        <Pill tone={member.role === 'Team Leader' ? 'amber' : 'gray'}>
                          {member.role || 'Member'}
                        </Pill>
                      </td>
                      <td className="px-4 py-3">
                        <Button
                          kind="outline"
                          size="sm"
                          onClick={() => setSelectedStudent({ ...member, teamStatus: team.name })}
                        >
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="flex justify-end border-t bg-slate-50 px-6 py-3.5">
          <Button kind="dark" onClick={onClose}>Close Details</Button>
        </div>
      </div>

      {selectedStudent && (
        <StudentProfileModal
          student={selectedStudent}
          teamStatus={selectedStudent.teamStatus}
          onClose={() => setSelectedStudent(null)}
        />
      )}
    </div>
  );
}
