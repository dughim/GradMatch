import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { Avatar, Button, Card, Input, MetricCard, Select, StatusBadge } from '../components/ui/index.jsx';
import PlaceholderView from '../components/shared/PlaceholderView.jsx';
import StudentEditModal from '../components/shared/StudentEditModal.jsx';
import StudentProfileModal from '../components/shared/StudentProfileModal.jsx';

export default function Students({ role, people = [], teams = [], onUpdateStudent }) {
  const [query, setQuery] = useState('');
  const [teamFilter, setTeamFilter] = useState('All students');
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [editing, setEditing] = useState(false);

  const getTeamsForStudent = (studentId) =>
    teams.filter((team) => team.members.some((member) => member.id === studentId));
  const selectedStudent = people.find((person) => person.id === selectedStudentId);

  const visiblePeople = useMemo(
    () => people.filter((student) => {
      const searchableText = `${student.name} ${student.universityId || ''}`.toLowerCase();
      const matchesQuery = searchableText.includes(query.toLowerCase());
      const hasTeam = teams.some((team) =>
        team.members.some((member) => member.id === student.id),
      );
      const matchesTeam = teamFilter === 'All students'
        || (teamFilter === 'In a team' && hasTeam)
        || (teamFilter === 'Individual' && !hasTeam);

      return matchesQuery && matchesTeam;
    }),
    [people, teams, query, teamFilter],
  );

  if (role !== 'Admin') {
    return <PlaceholderView page="Students" role={role} />;
  }

  const metrics = [
    ['Registered Students', people.length],
    ['Active Records', people.filter((person) => person.active !== false).length],
    ['Without a Team', people.filter((person) => getTeamsForStudent(person.id).length === 0).length],
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">Student Management</h1>
        <p className="mt-1 text-sm text-slate-500">
          Search student records, review academic profiles, and manage department records.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {metrics.map(([label, value]) => (
          <MetricCard key={label} label={label} value={value} />
        ))}
      </div>

      <Card className="grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-3 text-slate-400" />
          <Input
            className="pl-9"
            placeholder="Search name or university ID..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <Select
          value={teamFilter}
          onChange={(event) => setTeamFilter(event.target.value)}
        >
          <option>All students</option>
          <option>In a team</option>
          <option>Individual</option>
        </Select>
      </Card>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="gm-table">
            <thead>
              <tr className="border-b bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Academic Profile</th>
                <th className="px-4 py-3">Team Status</th>
                <th className="px-4 py-3">Record</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visiblePeople.map((student) => {
                const studentTeams = getTeamsForStudent(student.id);
                return (
                  <tr key={student.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar name={student.name} size="sm" />
                        <div>
                          <div className="font-semibold text-navy">{student.name}</div>
                          <div className="text-xs text-slate-500">
                            {student.universityId || 'No university ID'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {student.major} · {student.year}
                      <br />
                      GPA {student.gpa || '—'} · {student.workType || 'Work type not set'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-xs font-semibold text-navy">
                        {studentTeams.length
                          ? studentTeams.map((team) => team.name).join(', ')
                          : 'Individual'}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={student.active === false ? 'Inactive' : 'Active'} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Button
                          kind="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedStudentId(student.id);
                            setEditing(false);
                          }}
                        >
                          View Profile
                        </Button>
                        <Button
                          kind={student.active === false ? 'success' : 'danger'}
                          size="sm"
                          onClick={() => onUpdateStudent?.(student.id, {
                            active: student.active === false,
                          })}
                        >
                          {student.active === false ? 'Reactivate' : 'Deactivate'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {visiblePeople.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-4 py-10 text-center text-sm text-slate-500">
                    No student records match this search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {selectedStudent && !editing && (
        <StudentProfileModal
          student={selectedStudent}
          teamStatus={getTeamsForStudent(selectedStudent.id).map((team) => team.name).join(', ') || 'Individual'}
          onClose={() => setSelectedStudentId(null)}
          onEdit={() => setEditing(true)}
        />
      )}

      {selectedStudent && editing && (
        <StudentEditModal
          student={selectedStudent}
          onClose={() => {
            setEditing(false);
            setSelectedStudentId(null);
          }}
          onSave={(changes) => {
            onUpdateStudent?.(selectedStudent.id, changes);
            setEditing(false);
            setSelectedStudentId(null);
          }}
        />
      )}
    </div>
  );
}
