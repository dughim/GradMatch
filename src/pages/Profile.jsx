import React from 'react';
import ProfileWizard from './ProfileWizard.jsx';

export default function Profile({ setPage, profile, onSave }) {
  return <ProfileWizard setPage={setPage} profile={profile} onSave={onSave} />;
}
