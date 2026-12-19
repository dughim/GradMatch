import React from 'react';
import { AtSign, MessageCircle } from 'lucide-react';
import { Button, Card, Pill } from '../components/ui/index.jsx';

const profileFields = [
  ['Department', 'department'],
  ['Academic Position / Title', 'academicPosition'],
  ['Academic Rank', 'supervisorRank'],
  ['Campus Office Location', 'officeLocation'],
  ['Specialization', 'specialization'],
  ['Project Work Type', 'workType'],
  ['Research Interests', 'researchInterests'],
  ['Biography', 'biography'],
];

export default function SupervisorProfile({ profile, setPage }) {
  const phoneDigits = (profile?.phone || '').replace(/[^0-9]/g, '');
  const skills = (profile?.skills || '').split(',').map((skill) => skill.trim()).filter(Boolean);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">Profile</h1>
          <p className="mt-1 text-sm text-slate-500">
            View and update your academic and contact information.
          </p>
        </div>
        <Button onClick={() => setPage('Supervisor Profile Wizard')}>Edit Profile</Button>
      </div>

      <Card className="p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-extrabold text-navy">{profile?.name}</h2>
            <p className="mt-1 text-sm text-slate-500">{profile?.email}</p>
          </div>
          <Pill tone="blue">Supervisor · JUST</Pill>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {profileFields.map(([label, key]) => (
            <div
              key={key}
              className={['researchInterests', 'biography'].includes(key)
                ? 'border-t border-slate-100 pt-4 sm:col-span-2'
                : ''}
            >
              <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
                {label}
              </div>
              <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                {profile?.[key] || 'Not provided'}
              </p>
            </div>
          ))}

          <div className="border-t border-slate-100 pt-4 sm:col-span-2">
            <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Skills & Expertise
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {skills.map((skill) => <Pill key={skill}>{skill}</Pill>)}
              {skills.length === 0 && <span className="text-sm text-slate-500">Not provided</span>}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 sm:col-span-2">
            <div className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Contact Information
            </div>
            <div className="mt-2 flex flex-wrap gap-4 text-sm">
              {profile?.email && (
                <a href={`mailto:${profile.email}`} className="inline-flex items-center gap-2 text-blue-700 hover:underline">
                  <AtSign size={17} />{profile.email}
                </a>
              )}
              {profile?.phone && (
                <a
                  href={`https://wa.me/${phoneDigits}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-green-700 hover:underline"
                >
                  <MessageCircle size={17} />{profile.phone}
                </a>
              )}
              {!profile?.email && !profile?.phone && (
                <span className="text-slate-500">Not provided</span>
              )}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
