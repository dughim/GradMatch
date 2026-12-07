import React from 'react';
import AuthForm from '../components/shared/AuthForm.jsx';

export default function Login({ setPage }) {
  return <AuthForm mode="Login" setPage={setPage} />;
}
