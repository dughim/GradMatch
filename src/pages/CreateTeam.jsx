import React, { useState } from 'react';
import { Plus } from 'lucide-react';

import {
  Button,
  Card,
  Field,
  Input,
  Select,
} from '../components/ui/index.jsx';

// Available team visibility options
const visibilityOptions = [
  'Public',
  'Private',
  'Invite Only',
];

export default function CreateTeam({ onCreate }) {

  // Team Form State
  const [name, setName] = useState('AI Healthcare Team');

  const [domain, setDomain] = useState(
    'Artificial Intelligence'
  );

  const [description, setDescription] = useState(
    'A graduation project focused on applying AI in the healthcare field.'
  );

  const [visibility, setVisibility] = useState('Public');

  const [size, setSize] = useState(4);

  const [invite, setInvite] = useState('');

  // Handle Team Creation
  const handleCreateTeam = () => {
    const teamData = {
      name,
      domain,
      description,
      visibility,
      size,
      invites: invite,
      leader: 'Mohammad Al Doghim',
    };

    onCreate(teamData);
  };

  return (
    <div className="mx-auto max-w-3xl">

      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-navy">
          Create a Team
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Set up your team. You will automatically become its leader.
        </p>
      </div>

      {/* Team Creation Form */}
      <Card className="mt-5 space-y-5 p-6">

        {/* Team Name */}
        <Field label="Team Name">
          <Input
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </Field>

        {/* Project Domain */}
        <Field label="Project Domain">
          <Input
            value={domain}
            onChange={(event) => setDomain(event.target.value)}
            placeholder="Describe your project domain..."
          />
        </Field>

        {/* Team Size */}
        <Field label="Team Size (minimum 2, maximum 4)">
          <Select
            value={size}
            onChange={(event) =>
              setSize(Number(event.target.value))
            }
          >
            <option value={2}>2 members</option>
            <option value={3}>3 members</option>
            <option value={4}>4 members</option>
          </Select>
        </Field>

        {/* Team Leader */}
        <Field label="Team Leader">
          <Input
            value="Mohammad Al Doghim (You)"
            readOnly
          />
        </Field>

        {/* Student Invitations */}
        <Field label="Would you like to invite students?">
          <Input
            value={invite}
            onChange={(event) => setInvite(event.target.value)}
            placeholder="Enter student names or university emails (optional)"
          />
        </Field>

        {/* Team Visibility */}
        <Field label="Team Visibility">
          <div className="flex flex-wrap gap-5">

            {visibilityOptions.map((option) => (
              <label
                key={option}
                className="flex items-center gap-2 text-sm"
              >
                <input
                  type="radio"
                  name="teamVisibility"
                  value={option}
                  checked={visibility === option}
                  onChange={() => setVisibility(option)}
                />

                {option}
              </label>
            ))}

          </div>
        </Field>

        {/* Team Description */}
        <Field label="Team Description">
          <textarea
            rows="4"
            value={description}
            onChange={(event) =>
              setDescription(event.target.value)
            }
            className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-blue-500"
          />
        </Field>

        {/* Create Team Button */}
        <div className="flex justify-end">
          <Button onClick={handleCreateTeam}>
            <Plus size={15} />
            Create Team
          </Button>
        </div>

      </Card>

    </div>
  );
}
