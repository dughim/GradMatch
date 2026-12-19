
import React, { useMemo, useState } from 'react';
import { Search, Send } from 'lucide-react';

import {
  Avatar,
  Button,
  Card,
  Input,
  Pill,
  Select,
} from '../components/ui/index.jsx';

import StudentProfileModal from '../components/shared/StudentProfileModal.jsx';
import { normalizeStudentSkills } from '../data/studentSkills.js';

export default function FindTeammates({
  people,
  requests,
  setRequests,
  teams = [],
}) {
  // Search, Sorting, and Profile Modal State
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('Best Match');
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Filter and Sort Students
  const visiblePeople = useMemo(() => {
    const filteredPeople = people.filter((person) =>
      person.name.toLowerCase().includes(query.toLowerCase())
    );

    return filteredPeople.sort((first, second) => {
      if (sort === 'Best Match') {
        return second.match - first.match;
      }

      return first.name.localeCompare(second.name);
    });
  }, [people, query, sort]);

  // Send Match Request
  const sendRequest = (personId) => {
    setRequests((currentRequests) =>
      currentRequests.includes(personId)
        ? currentRequests
        : [...currentRequests, personId]
    );
  };

  const openStudentProfile = (person) => {
    const memberships = teams.filter((team) => team.members.some((member) => member.id === person.id));
    setSelectedStudent({ ...person, teamStatus: memberships.map((team) => team.name).join(', ') || 'Individual' });
  };

  return (
    <div>
      {/* Page Header */}
      <div className="mb-5">
        <h1 className="text-2xl font-extrabold text-navy">
          Find Teammates
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Explore the best matches and view student profiles.
        </p>
      </div>

      {/* Search and Sorting */}
      <Card className="mb-4 grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
        <div className="relative min-w-0">
          <Search
            className="absolute left-3 top-3 text-slate-400"
            size={15}
          />

          <Input
            className="pl-9"
            placeholder="Search student by name..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>

        <Select
          value={sort}
          onChange={(event) => setSort(event.target.value)}
        >
          <option>Best Match</option>
          <option>Name</option>
        </Select>
      </Card>

      {/* Student Results */}
      <div className="space-y-3">
        {visiblePeople.map((person) => {
          const requestSent = requests.includes(person.id);

          return (
            <Card key={person.id} className="p-4">
              <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_auto] xl:items-center">
                {/* Student Information */}
                <div className="flex min-w-0 items-start gap-3">
                  <Avatar
                    name={person.name}
                    size="lg"
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-bold text-navy">
                        {person.name}
                      </h2>

                      {person.id === 1 && (
                        <Pill tone="green">
                          Best Match
                        </Pill>
                      )}

                      <Pill tone="gray">
                        {person.major} · {person.year}
                      </Pill>
                    </div>

                    {/* Student Skills */}
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {normalizeStudentSkills(person.skills).map((skill) => (
                        <Pill key={skill.name} tone="blue">
                          {skill.name} · {skill.proficiency}
                        </Pill>
                      ))}
                    </div>

                    {/* Match Explanation */}
                    <p className="mt-2 text-xs text-slate-500">
                      {person.reason}
                    </p>
                  </div>
                </div>

                {/* Match Score and Actions */}
                <div className="flex flex-wrap items-center gap-2 xl:justify-end">
                  <Pill tone="green">
                    Match: {person.match}%
                  </Pill>

                  <Button
                    kind="outline"
                    onClick={() => openStudentProfile(person)}
                  >
                    View Profile
                  </Button>

                  <Button
                    onClick={() => sendRequest(person.id)}
                    disabled={requestSent}
                    className="whitespace-nowrap"
                  >
                    {requestSent ? (
                      'Request Sent'
                    ) : (
                      <>
                        <Send size={14} />
                        Send Match Request
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}

        {/* Empty Search Results */}
        {visiblePeople.length === 0 && (
          <Card className="p-10 text-center text-sm text-slate-500">
            No students found.
          </Card>
        )}
      </div>

      {/* Student Profile Modal */}
      {selectedStudent && (
        <StudentProfileModal
          student={selectedStudent}
          onClose={() => setSelectedStudent(null)}
        />
      )}
    </div>
  );
}
