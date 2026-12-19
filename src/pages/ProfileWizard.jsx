import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, AtSign, MessageCircle } from 'lucide-react';
import { Button, Card, Field, Input, Pill, Select, Textarea } from '../components/ui/index.jsx';

const steps = ['Basic Information', 'Skills, Interests & Preferences', 'Summary'];

const listToText = (value) => Array.isArray(value) ? value.map(item => typeof item === 'string' ? item : item.name).join(', ') : value || '';
const textToList = (value) => value.split(',').map((item) => item.trim()).filter(Boolean);

export default function ProfileWizard({ setPage, profile, onSave }) {
  const [step, setStep] = useState(0);
  const [skillName, setSkillName] = useState('');
  const [skillLevel, setSkillLevel] = useState('Beginner');
  const [form, setForm] = useState(() => ({
    ...profile,
    skills: Array.isArray(profile?.skills) ? profile.skills.map(item => typeof item === 'string' ? { name: item, proficiency: 'Beginner' } : { name: item.name, proficiency: item.proficiency || 'Beginner' }) : [],
    interests: listToText(profile?.interests),
  }));

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const whatsappNumber = (form.phone || '').replace(/[^0-9]/g, '');

  const saveProfile = () => {
    onSave?.({
      ...form,
      skills: form.skills.filter(item => item.name.trim()).map(item => ({ name: item.name.trim(), proficiency: item.proficiency })),
      interests: textToList(form.interests),
      name: form.name.trim(),
      universityId: form.universityId.trim(),
      email: form.email.trim(),
    });
    setPage?.('Dashboard');
  };

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-4 md:px-0 md:py-7">
      <h1 className="text-2xl font-extrabold text-navy">Complete Your Profile</h1>
      <p className="mt-1 text-sm text-slate-500">
        Add clear information so students can understand your skills, interests, and preferred type of work.
      </p>

      <div className="mt-5 grid gap-5 md:grid-cols-[230px_1fr]">
        <Card className="h-fit p-3">
          {steps.map((stepTitle, index) => (
            <button
              key={stepTitle}
              type="button"
              aria-current={step === index ? 'step' : undefined}
              onClick={() => setStep(index)}
              className={`mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-xs font-semibold ${
                step === index ? 'bg-gold text-navy' : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200">{index + 1}</span>
              {stepTitle}
            </button>
          ))}
        </Card>

        <Card className="p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-bold text-navy">{steps[step]}</h2>
            <Pill>{step + 1} of 3</Pill>
          </div>

          {step === 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full Name">
                <Input value={form.name || ''} onChange={(event) => update('name', event.target.value)} />
              </Field>
              <Field label="University ID">
                <Input value={form.universityId || ''} onChange={(event) => update('universityId', event.target.value)} />
              </Field>
              <Field label="Major">
                <Input value={form.major || ''} onChange={(event) => update('major', event.target.value)} />
              </Field>
              <Field label="Academic Year">
                <Select value={form.year || '4th Year'} onChange={(event) => update('year', event.target.value)}>
                  <option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option>
                </Select>
              </Field>
              <Field label="GPA (Optional)">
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
              <Field label="Preferred Contact Email (Mandatory)">
                <Input type="email" required value={form.email || ''} onChange={(event) => update('email', event.target.value)} placeholder="name@university.edu" />
              </Field>
              <Field label="Phone Number (Optional)">
                <Input type="tel" value={form.phone || ''} onChange={(event) => update('phone', event.target.value)} placeholder="+962..." />
              </Field>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <b>Important:</b> Include your skills, interests, and preferences about the kind of work you want to do.
                This information helps GradMatch find suitable teammates.
              </div>
              <div>
                <Field label="Add Skill">
                  <div className="grid gap-2 sm:grid-cols-[1fr_180px_auto]">
                    <Input value={skillName} onChange={event => setSkillName(event.target.value)} placeholder="e.g. Python, UI Design" />
                    <Select value={skillLevel} onChange={event => setSkillLevel(event.target.value)}>
                      {['Beginner','Intermediate','Advanced','Expert'].map(level => <option key={level}>{level}</option>)}
                    </Select>
                    <Button type="button" onClick={() => { if (!skillName.trim()) return; update('skills', [...form.skills, { name: skillName.trim(), proficiency: skillLevel }]); setSkillName(''); }}>Add Skill</Button>
                  </div>
                </Field>
                <div className="mt-3 space-y-2">
                  {form.skills.map((skill, index) => <div key={`${skill.name}-${index}`} className="flex flex-wrap items-center gap-2 rounded-lg border p-3">
                    <span className="min-w-28 flex-1 text-sm font-semibold">{skill.name}</span>
                    <Select value={skill.proficiency} onChange={event => update('skills', form.skills.map((item,i) => i === index ? {...item, proficiency:event.target.value} : item))}>
                      {['Beginner','Intermediate','Advanced','Expert'].map(level => <option key={level}>{level}</option>)}
                    </Select>
                    <Button kind="outline" size="sm" onClick={() => update('skills', form.skills.filter((_,i) => i !== index))}>Remove</Button>
                  </div>)}
                  {!form.skills.length && <p className="text-xs text-slate-500">No skills added yet.</p>}
                </div>
              </div>
              <Field label="Interests">
                <Textarea
                  rows="4"
                  value={form.interests}
                  onChange={(event) => update('interests', event.target.value)}
                  placeholder="What topics or fields interest you?"
                />
              </Field>
              <Field label="Preferences — what do you prefer to work on?">
                <Textarea
                  rows="4"
                  value={form.preferences || ''}
                  onChange={(event) => update('preferences', event.target.value)}
                  placeholder="Describe your preferred project, role, collaboration style, or technologies..."
                />
              </Field>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="rounded-lg bg-skysoft p-4">
                <b className="text-navy">Basic Information</b>
                <p className="mt-1 text-sm">{form.name} · {form.universityId} · {form.major} · {form.year}{form.gpa ? ` · GPA ${form.gpa}` : ''}</p>
                <p className="mt-2 text-sm">Project work: {form.workType}</p>
                <div className="mt-3 flex items-center gap-3">
                  {form.email && (
                    <a href={`mailto:${form.email}`} className="text-blue-700" aria-label="Send email">
                      <AtSign size={20} />
                    </a>
                  )}
                  {form.phone && (
                    <a
                      href={`https://wa.me/${whatsappNumber}`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-green-700"
                      aria-label="Contact on WhatsApp"
                    >
                      <MessageCircle size={20} />
                    </a>
                  )}
                  <span className="text-xs text-slate-600">{form.email}{form.phone ? ` · ${form.phone}` : ''}</span>
                </div>
              </div>
              {[
                ['Skills', form.skills.map(skill => `${skill.name} (${skill.proficiency})`).join(', ')],
                ['Interests', form.interests],
                ['Preferences', form.preferences],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg border p-4">
                  <b className="text-sm text-navy">{label}</b>
                  <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">{value || 'Not provided yet'}</p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-8 flex justify-between border-t pt-5">
            <Button kind="ghost" onClick={() => setStep((current) => Math.max(0, current - 1))} disabled={step === 0}>
              <ArrowLeft size={15} /> Back
            </Button>
            {step < 2 ? (
              <Button disabled={step === 0 && !(form.email || '').includes('@')} onClick={() => setStep((current) => current + 1)}>
                Next <ArrowRight size={15} />
              </Button>
            ) : (
              <Button onClick={saveProfile}>Save Profile</Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
