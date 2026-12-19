import React, { useEffect } from 'react';
import { AtSign, MessageCircle, X } from 'lucide-react';
import { Avatar, Button, Card, IconButton, Pill } from '../ui/index.jsx';
import { normalizeStudentSkills } from '../../data/studentSkills.js';

export default function StudentProfileModal({ student, onClose, onEdit, teamStatus }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') onClose();
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!student) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-navy/60 p-4"
      onClick={(event) => {
        event.stopPropagation();
        onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="student-profile-title"
        className="my-auto w-full max-w-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <Card className="p-5 shadow-xl sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <Avatar name={student.name} size="lg" />
              <div className="min-w-0">
                <h2 id="student-profile-title" className="text-xl font-extrabold text-navy">
                  {student.name}
                </h2>
              <p className="mt-1 text-sm text-slate-500">
                  {student.major} · {student.year}
                </p>
              </div>
            </div>
            <IconButton
              label="Close student profile"
              onClick={onClose}
              className="!bg-transparent text-slate-500 hover:!bg-slate-100 hover:text-navy"
            >
              <X size={20} />
            </IconButton>
          </div>
  
          <div className="mt-6 space-y-5">
            <section>
              <h3 className="text-sm font-bold text-navy">Academic Information</h3>
              <p className="mt-2 text-sm text-slate-600">
                University ID: {student.universityId || 'Not provided'} · GPA: {student.gpa || 'Not provided'}
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Project work type: {student.workType || 'Not provided'}
              </p>
              {teamStatus && <p className="mt-1 text-sm text-slate-600">Team: {teamStatus}</p>}
            </section>

            <section>
              <h3 className="text-sm font-bold text-navy">Student Bio</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{student.bio || 'Not provided yet.'}</p>
            </section>
  
            <section>
              <h3 className="text-sm font-bold text-navy">Skills</h3>
              <div className="mt-2 flex flex-wrap gap-2">
                {normalizeStudentSkills(student.skills).map((skill) => (
                  <Pill key={skill.name} tone="blue">
                    {skill.name} · {skill.proficiency}
                  </Pill>
                ))}
              </div>
            </section>
  
            <section>
              <h3 className="text-sm font-bold text-navy">Interests</h3>
              <p className="mt-2 text-sm text-slate-600">{(student.interests || []).join(' · ') || 'Not provided yet.'}</p>
            </section>
  
            <section>
              <h3 className="text-sm font-bold text-navy">Preferences</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                {student.preferences || 'Not provided yet.'}
              </p>
            </section>
  
            <section>
              <h3 className="text-sm font-bold text-navy">Contact</h3>
              <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-slate-600">
                {student.email && (
                  <a
                    href={`mailto:${student.email}`}
                    className="inline-flex items-center gap-2 text-blue-700 hover:underline"
                  >
                    <AtSign size={19} />
                    {student.email}
                  </a>
                )}
                {student.phone && (
                  <a
                    href={`https://wa.me/${student.phone.replace(/[^0-9]/g, '')}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 text-green-700 hover:underline"
                  >
                    <MessageCircle size={19} />
                    WhatsApp
                  </a>
                )}
                {!student.email && !student.phone && <span>No contact information provided.</span>}
              </div>
            </section>
          </div>
  
          <div className="mt-6 flex justify-end border-t border-slate-200 pt-4">
            {onEdit && <Button kind="outline" onClick={onEdit} className="mr-2">Edit Student</Button>}
            <Button kind="outline" onClick={onClose}>Close Profile</Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
