import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, AtSign, MessageCircle } from 'lucide-react';
import { Button, Card, Field, Input, Pill, Select, Textarea } from '../components/ui/index.jsx';

const steps = ['Basic Information', 'Academic Profile', 'Summary'];

export default function SupervisorProfileWizard({ profile, onSave }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ ...profile });
  const [error, setError] = useState('');
  const update = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setError('');
  };

  const save = () => {
    if (!form.name.trim() || !form.email.trim() || !form.email.includes('@')) {
      setError('Enter a supervisor name and a valid university email.');
      setStep(0);
      return;
    }
    onSave({
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      department: form.department.trim(),
      academicPosition: form.academicPosition.trim(),
      specialization: form.specialization.trim(),
      skills: form.skills.trim(),
      interests: form.interests.trim(),
      researchInterests: form.researchInterests.trim(),
      preferences: form.preferences.trim(),
      biography: form.biography.trim(),
    });
  };

  const whatsappNumber = (form.phone || '').replace(/[^0-9]/g, '');

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-navy">Edit Supervisor Profile</h1>
        <p className="mt-1 text-sm text-slate-500">Update your contact details, academic position, and research profile.</p>
      </div>

      <div className="grid gap-5 md:grid-cols-[230px_1fr]">
        <Card className="h-fit p-3">
          {steps.map((title, index) => (
            <button
              key={title}
              type="button"
              aria-current={step === index ? 'step' : undefined}
              onClick={() => setStep(index)}
              className={`mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-xs font-semibold ${
                step === index
                  ? 'bg-gold font-bold text-navy'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-200">{index + 1}</span>
              {title}
            </button>
          ))}
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-navy">{steps[step]}</h2>
            <Pill>{step + 1} of 3</Pill>
          </div>
          {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">{error}</p>}

          {step === 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full Name"><Input value={form.name || ''} onChange={(event) => update('name', event.target.value)} /></Field>
              <Field label="University Email"><Input type="email" value={form.email || ''} onChange={(event) => update('email', event.target.value)} /></Field>
              <Field label="Department"><Input value={form.department || ''} onChange={(event) => update('department', event.target.value)} /></Field>
              <Field label="Academic Position / Title"><Input value={form.academicPosition || ''} onChange={(event) => update('academicPosition', event.target.value)} /></Field>
              <Field label="Academic Rank"><Select value={form.supervisorRank || 'Assistant Professor'} onChange={(event) => update('supervisorRank', event.target.value)}><option>Professor</option><option>Associate Professor</option><option>Assistant Professor</option><option>Lecturer</option></Select></Field>
              <Field label="Campus Office Location"><Input value={form.officeLocation || ''} onChange={(event) => update('officeLocation', event.target.value)} placeholder="Building, floor, and office number" /></Field>
              <Field label="Phone Number"><Input type="tel" value={form.phone || ''} onChange={(event) => update('phone', event.target.value)} placeholder="+962..." /></Field>
              <Field label="Project Work Type">
                <Select value={form.workType || 'Application'} onChange={(event) => update('workType', event.target.value)}>
                  <option>Research</option>
                  <option>Application</option>
                  <option>Both Research and Application</option>
                </Select>
              </Field>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <Field label="Specialization">
                <Input
                  value={form.specialization || ''}
                  onChange={(event) => update('specialization', event.target.value)}
                />
              </Field>
              <Field label="Skills & Expertise">
                <Textarea
                  rows="3"
                  value={form.skills || ''}
                  onChange={(event) => update('skills', event.target.value)}
                />
              </Field>
              <Field label="Research Interests">
                <Textarea
                  rows="3"
                  value={form.researchInterests || form.interests || ''}
                  onChange={(event) => {
                    update('researchInterests', event.target.value);
                    update('interests', event.target.value);
                  }}
                />
              </Field>
              <Field label="Supervision Preferences">
              <Textarea
                  rows="3"
                  value={form.preferences || ''}
                  onChange={(event) => update('preferences', event.target.value)}
                />
              </Field>
              <Field label="Biography">
              <Textarea
                  rows="4"
                  value={form.biography || ''}
                  onChange={(event) => update('biography', event.target.value)}
                />
              </Field>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <Card className="bg-skysoft p-4 shadow-none">
                <h3 className="font-bold text-navy">Personal & Academic Information</h3>
                <p className="mt-2 text-sm text-slate-700">{form.name} · {form.email}</p>
                <p className="mt-1 text-sm text-slate-700">{form.department || 'Department not provided'} · {form.academicPosition || 'Position not provided'} · {form.supervisorRank || 'Assistant Professor'}</p>
                <p className="mt-1 text-sm text-slate-700">Office: {form.officeLocation || 'Not provided'}</p>
                <p className="mt-1 text-sm text-slate-700">Project work: {form.workType}</p>
                <div className="mt-3 flex items-center gap-3">
                  {form.email && (
                    <a href={`mailto:${form.email}`} className="text-blue-700" aria-label="Email supervisor">
                      <AtSign size={19} />
                    </a>
                  )}
                  {form.phone && (
                    <a
                      href={`https://wa.me/${whatsappNumber}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-green-700"
                      aria-label="Contact supervisor on WhatsApp"
                    >
                      <MessageCircle size={19} />
                    </a>
                  )}
                  <span className="text-xs text-slate-600">{form.phone || form.email}</span>
                </div>
              </Card>
              {[
                ['Specialization', form.specialization],
                ['Skills & Expertise', form.skills],
                ['Research Interests', form.researchInterests],
                ['Supervision Preferences', form.preferences],
                ['Biography', form.biography],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg border p-4">
                  <h3 className="text-sm font-bold text-navy">{label}</h3>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
                    {value || 'Not provided yet'}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-7 flex justify-between border-t pt-5">
            <Button kind="ghost" onClick={() => setStep((current) => Math.max(current - 1, 0))} disabled={step === 0}><ArrowLeft size={15} />Back</Button>
            {step < 2 ? <Button onClick={() => setStep((current) => current + 1)}>Next<ArrowRight size={15} /></Button> : <Button onClick={save}>Save Profile</Button>}
          </div>
        </Card>
      </div>
    </div>
  );
}
