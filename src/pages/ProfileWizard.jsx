
import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  AtSign,
  MessageCircle,
} from 'lucide-react';

import {
  Button,
  Card,
  Field,
  Input,
  Pill,
  Select,
} from '../components/ui/index.jsx';

export default function ProfileWizard({ setPage }) {
  // Wizard State
  const [step, setStep] = useState(0);

  // Basic Information
  const [name, setName] = useState('Mohammad Al Doghim');
  const [uid, setUid] = useState('168946');
  const [major, setMajor] = useState('Computer Science');
  const [year, setYear] = useState('4th Year');
  const [gpa, setGpa] = useState('3.4');
  const [email, setEmail] = useState('mialdoghim23@cit.just.edu.jo');
  const [phone, setPhone] = useState('');
  const [workType, setWorkType] = useState(
    'Application'
  );

  // Skills, Interests, and Preferences
  const [skills, setSkills] = useState(
    'Python, React, SQL, Machine Learning'
  );

  const [interests, setInterests] = useState(
    'Artificial Intelligence, Web Development, Healthcare'
  );

  const [preferences, setPreferences] = useState(
    'I prefer working on practical applications with a collaborative team.'
  );

  const steps = [
    'Basic Information',
    'Skills, Interests & Preferences',
    'Summary',
  ];

  const handleNext = () => {
    if (step === 2) {
      setPage('Dashboard');
      return;
    }

    setStep((currentStep) => currentStep + 1);
  };

  const handleBack = () => {
    setStep((currentStep) => Math.max(0, currentStep - 1));
  };

  const whatsappNumber = phone.replace(/[^0-9]/g, '');

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-4 md:px-0 md:py-7">
      {/* Page Header */}
      <h1 className="text-2xl font-extrabold text-navy">
        Complete Your Profile
      </h1>

      <p className="mt-1 text-sm text-slate-500">
        Add clear information so students can understand your skills,
        interests, and preferred type of work.
      </p>

      <div className="mt-5 grid gap-5 md:grid-cols-[230px_1fr]">
        {/* Wizard Navigation */}
        <Card className="h-fit p-3">
          {steps.map((stepTitle, index) => (
            <button
              key={stepTitle}
              onClick={() => setStep(index)}
              className={`mb-1 flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-xs font-semibold ${
                step === index
                  ? 'bg-gold text-navy'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-200">
                {index + 1}
              </span>

              {stepTitle}
            </button>
          ))}
        </Card>

        {/* Wizard Content */}
        <Card className="p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-lg font-bold text-navy">
              {steps[step]}
            </h2>

            <Pill>
              {step + 1} of 3
            </Pill>
          </div>

          {/* Step 1: Basic Information */}
          {step === 0 && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full Name">
                <Input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
              </Field>

              <Field label="University ID">
                <Input
                  value={uid}
                  onChange={(event) => setUid(event.target.value)}
                />
              </Field>

              <Field label="Major">
                <Input
                  value={major}
                  onChange={(event) => setMajor(event.target.value)}
                />
              </Field>

              <Field label="Academic Year">
                <Select
                  value={year}
                  onChange={(event) => setYear(event.target.value)}
                >
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                </Select>
              </Field>

              <Field label="GPA (Optional)">
                <Input
                  value={gpa}
                  onChange={(event) => setGpa(event.target.value)}
                />
              </Field>

              <Field label="Project Work Type">
                <Select
                  value={workType}
                  onChange={(event) => setWorkType(event.target.value)}
                >
                  <option>Research</option>
                  <option>Application</option>
                </Select>
              </Field>

              <Field label="Preferred Contact Email (Mandatory)">
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@university.edu"
                />
              </Field>

              <Field label="Phone Number (Optional)">
                <Input
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="+962..."
                />
              </Field>
            </div>
          )}

          {/* Step 2: Skills, Interests, and Preferences */}
          {step === 1 && (
            <div className="space-y-5">
              <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                <b>Important:</b> Include your skills, interests, and
                preferences about the kind of work you want to do.
                This information helps GradMatch find suitable teammates.
              </div>

              <Field label="Skills">
                <textarea
                  rows="4"
                  value={skills}
                  onChange={(event) => setSkills(event.target.value)}
                  placeholder="Write your technical and soft skills..."
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                />
              </Field>

              <Field label="Interests">
                <textarea
                  rows="4"
                  value={interests}
                  onChange={(event) => setInterests(event.target.value)}
                  placeholder="What topics or fields interest you?"
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                />
              </Field>

              <Field label="Preferences — what do you prefer to work on?">
                <textarea
                  rows="4"
                  value={preferences}
                  onChange={(event) => setPreferences(event.target.value)}
                  placeholder="Describe your preferred project, role, collaboration style, or technologies..."
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                />
              </Field>
            </div>
          )}

          {/* Step 3: Profile Summary */}
          {step === 2 && (
            <div className="space-y-4">
              {/* Basic Information Summary */}
              <div className="rounded-lg bg-skysoft p-4">
                <b className="text-navy">
                  Basic Information
                </b>

                <p className="mt-1 text-sm">
                  {name} · {uid} · {major} · {year}
                  {gpa ? ` · GPA ${gpa}` : ''}
                </p>

                <p className="mt-2 text-sm">
                  Project work: {workType}
                </p>

                {/* Contact Information */}
                <div className="mt-3 flex items-center gap-3">
                  <a
                    href={`mailto:${email}`}
                    className="text-blue-700"
                    aria-label="Send email"
                  >
                    <AtSign size={20} />
                  </a>

                  {phone && (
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

                  <span className="text-xs text-slate-600">
                    {email}
                    {phone ? ` · ${phone}` : ''}
                  </span>
                </div>
              </div>

              {/* Skills, Interests, and Preferences Summary */}
              {[
                ['Skills', skills],
                ['Interests', interests],
                ['Preferences', preferences],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-lg border p-4"
                >
                  <b className="text-sm text-navy">
                    {label}
                  </b>

                  <p className="mt-2 whitespace-pre-wrap text-sm text-slate-600">
                    {value || 'Not provided yet'}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Wizard Actions */}
          <div className="mt-8 flex justify-between border-t pt-5">
            <Button
              kind="ghost"
              onClick={handleBack}
              disabled={step === 0}
            >
              <ArrowLeft size={15} />
              Back
            </Button>

            <Button
              disabled={step === 0 && !email.includes('@')}
              onClick={handleNext}
            >
              {step === 2 ? 'Save Profile' : 'Next'}
              <ArrowRight size={15} />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
