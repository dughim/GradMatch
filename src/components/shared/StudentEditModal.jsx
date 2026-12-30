import React, { useState } from 'react';
import { Button, Card, Field, Input, Select, Textarea } from '../ui/index.jsx';

const asText = (value) => Array.isArray(value) ? value.map(item => typeof item === 'string' ? item : item.name).join(', ') : value || '';
const asList = (value) => value.split(',').map((item) => item.trim()).filter(Boolean);

export default function StudentEditModal({ student, onClose, onSave }) {
  const [form, setForm] = useState(() => ({
    ...student,
    skills: asText(student.skills),
    interests: asText(student.interests),
  }));

  const update = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const save = (event) => {
    event.preventDefault();
    onSave({
      ...form,
      skills: asList(form.skills).map(name => { const previous = (student.skills || []).find(item => (typeof item === 'string' ? item : item.name).toLowerCase() === name.toLowerCase()); return { name, proficiency: typeof previous === 'string' ? 'Beginner' : previous?.proficiency || 'Beginner' }; }),
      interests: asList(form.interests),
      name: form.name.trim(),
      universityId: (form.universityId || '').trim(),
      email: (form.email || '').trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-navy/60 p-4"
      onClick={onClose}
    >
      <Card
        className="my-auto w-full max-w-3xl p-5 shadow-xl sm:p-7"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 className="text-xl font-extrabold text-navy">Edit Student Record</h2>
        <p className="mt-1 text-sm text-slate-500">
          Update {student.name}&apos;s shared student profile.
        </p>

        <form onSubmit={save} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full Name">
              <Input required value={form.name} onChange={(event) => update('name', event.target.value)} />
            </Field>
            <Field label="University ID">
              <Input value={form.universityId || ''} onChange={(event) => update('universityId', event.target.value)} />
            </Field>
            <Field label="Major">
              <Input value={form.major || ''} onChange={(event) => update('major', event.target.value)} />
            </Field>
            <Field label="Academic Year">
              <Select value={form.year || '4th Year'} onChange={(event) => update('year', event.target.value)}>
                <option>1st Year</option>
                <option>2nd Year</option>
                <option>3rd Year</option>
                <option>4th Year</option>
              </Select>
            </Field>
            <Field label="GPA">
              <Input value={form.gpa || ''} onChange={(event) => update('gpa', event.target.value)} />
            </Field>
            <Field label="Project Work Type">
              <Select value={form.workType || ''} onChange={(event) => update('workType', event.target.value)}>
                <option value="">Select work type</option>
                <option>Research</option>
                <option>Application</option>
                <option>Both Research and Application</option>
              </Select>
            </Field>
            <Field label="University Email">
              <Input type="email" value={form.email || ''} onChange={(event) => update('email', event.target.value)} />
            </Field>
            <Field label="Phone">
              <Input value={form.phone || ''} onChange={(event) => update('phone', event.target.value)} />
            </Field>
          </div>

          <Field label="Skills">
            <Input value={form.skills} onChange={(event) => update('skills', event.target.value)} />
          </Field>
          <Field label="Interests">
            <Input value={form.interests} onChange={(event) => update('interests', event.target.value)} />
          </Field>
          <Field label="Preferences">
            <Textarea
              rows="3"
              value={form.preferences || ''}
              onChange={(event) => update('preferences', event.target.value)}
            />
          </Field>
          <Field label="Biography">
            <Textarea
              rows="3"
              value={form.bio || ''}
              onChange={(event) => update('bio', event.target.value)}
            />
          </Field>

          <div className="flex justify-end gap-2 border-t pt-4">
            <Button type="button" kind="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit">Save Student</Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
