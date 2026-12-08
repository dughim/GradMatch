import React, { useState } from 'react';
import { GraduationCap } from 'lucide-react';
import { Button, Card, Checkbox, Field, Input } from '../ui/index.jsx';

export default function AuthForm({ mode, setPage, profile, onUpdateProfile }) {
  const isLogin = mode === 'Login';
  const [form, setForm] = useState(() => ({
    loginIdentifier: profile?.universityId || profile?.email || '',
    universityId: profile?.universityId || '',
    fullName: profile?.name || '',
    email: profile?.email || '',
    password: '',
    confirmPassword: '',
  }));

  const fields = isLogin
    ? [
      { key: 'loginIdentifier', label: 'University ID or Email', type: 'text' },
      { key: 'password', label: 'Password', type: 'password' },
    ]
    : [
      { key: 'universityId', label: 'University ID', type: 'text' },
      { key: 'fullName', label: 'Full Name', type: 'text' },
      { key: 'email', label: 'Email (University)', type: 'email' },
      { key: 'password', label: 'Password', type: 'password' },
      { key: 'confirmPassword', label: 'Confirm Password', type: 'password' },
    ];

  const updateField = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const continueToProfile = (event) => {
    event.preventDefault();
    if (!isLogin) {
      onUpdateProfile?.({
        universityId: form.universityId.trim(),
        name: form.fullName.trim(),
        email: form.email.trim(),
      });
    }
    setPage('Profile Wizard');
  };

  return (
    <div className="flex min-h-[calc(100vh-64px)] items-center justify-center bg-[linear-gradient(120deg,#e7f2fc,#f8fafc)] p-5">
      <Card className="w-full max-w-md p-7">
        <div className="mb-5 text-center">
          <GraduationCap className="mx-auto text-navy" size={34} />
          <h2 className="mt-2 text-2xl font-extrabold text-navy">
            {isLogin ? 'Welcome Back' : 'Create Account'}
          </h2>
          <p className="mt-1 text-xs text-slate-500">Use your university account to continue</p>
        </div>

        <form className="space-y-3" onSubmit={continueToProfile}>
          {fields.map(({ key, label, type }) => (
            <Field key={key} label={label}>
              <Input
                type={type}
                placeholder={label}
                value={form[key]}
                onChange={(event) => updateField(key, event.target.value)}
              />
            </Field>
          ))}

          {isLogin && (
            <div className="my-3 flex items-center justify-between gap-3 text-xs">
              <label className="inline-flex items-center gap-2 text-slate-600">
                <Checkbox />
                Remember me
              </label>
              <Button type="button" kind="link" size="sm">Forgot Password?</Button>
            </div>
          )}

          <Button type="submit" className="mt-2 w-full">
            {isLogin ? 'Login' : 'Create Account'}
          </Button>
        </form>
        <p className="mt-4 text-center text-xs text-slate-500">
          {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
          <Button
            kind="link"
            size="sm"
            onClick={() => setPage(isLogin ? 'Register' : 'Login')}
          >
            {isLogin ? 'Create Account' : 'Log in'}
          </Button>
        </p>
      </Card>
    </div>
  );
}
