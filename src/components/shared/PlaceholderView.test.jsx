
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import PlaceholderView from './PlaceholderView';

describe('PlaceholderView', () => {
  it('displays the correct content for Settings page', () => {
    render(<PlaceholderView page="Settings" role="Student" />);

    expect(
      screen.getByRole('heading', { name: 'Account Settings' })
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        'Manage notifications, privacy, and account preferences.'
      )
    ).toBeInTheDocument();
  });

  it('displays the correct user role', () => {
    render(<PlaceholderView page="Settings" role="Supervisor" />);

    expect(screen.getByText('Supervisor workspace')).toBeInTheDocument();
  });

  it('uses the page name when no predefined content exists', () => {
    render(<PlaceholderView page="Custom Page" role="Admin" />);

    expect(
      screen.getByRole('heading', { name: 'Custom Page' })
    ).toBeInTheDocument();
  });

  it('displays all three starter modules', () => {
    render(<PlaceholderView page="Settings" role="Student" />);

    expect(screen.getByText('Overview')).toBeInTheDocument();
    expect(screen.getByText('Recommendations')).toBeInTheDocument();
    expect(screen.getByText('Activity')).toBeInTheDocument();
  });
});
