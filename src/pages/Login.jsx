import React from 'react';
import AuthForm from '../components/shared/AuthForm.jsx';

export default function Login(props) {
  return <AuthForm mode="Login" {...props} />;
}
