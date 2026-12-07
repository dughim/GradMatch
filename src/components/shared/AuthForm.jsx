import React from 'react';
import { GraduationCap } from 'lucide-react';
import { Button, Card, Field, Input } from '../ui/index.jsx';

export default function AuthForm({ mode, setPage }) {
  const isLogin = mode === 'Login';
  const fields = isLogin
    ? ['University ID or Email', 'Password']
    : ['University ID', 'Full Name', 'Email (University)', 'Password', 'Confirm Password'];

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

        <div className="space-y-3">
          {fields.map((label) => (
            <Field key={label} label={label}>
              <Input
                placeholder={label}
                type={label.toLowerCase().includes('password') ? 'password' : 'text'}
              />
            </Field>
          ))}
        </div>

        {isLogin && (
          <div className="my-3 flex justify-between text-xs">
            <label>
              <input type="checkbox" className="mr-2" />
              Remember me
            </label>
            <button className="font-semibold text-blue-700">Forgot Password?</button>
          </div>
        )}

        <Button className="mt-5 w-full" onClick={() => setPage('Profile Wizard')}>
          {isLogin ? 'Login' : 'Create Account'}
        </Button>
        <p className="mt-4 text-center text-xs text-slate-500">
          {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
          <button
            className="font-bold text-blue-700"
            onClick={() => setPage(isLogin ? 'Register' : 'Login')}
          >
            {isLogin ? 'Create Account' : 'Log in'}
          </button>
        </p>
      </Card>
    </div>
  );
}
