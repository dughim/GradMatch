import React from 'react';
import AuthForm from '../components/shared/AuthForm.jsx';

export default function Register({ setPage }) {
  return <AuthForm mode="Register" setPage={setPage} />;
}
