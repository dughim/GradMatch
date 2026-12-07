
import React from 'react';

import {
  ArrowRight,
  Briefcase,
  Lightbulb,
  Users,
  UsersRound,
} from 'lucide-react';

import {
  Button,
  Card,
  Pill,
} from '../components/ui/index.jsx';

// Landing Page Features
const platformFeatures = [
  {
    icon: Users,
    title: 'AI Matching',
    description:
      'Find compatible students with clear match explanations.',
  },
  {
    icon: UsersRound,
    title: 'Team Formation',
    description:
      'Discover teams and send or review join requests.',
  },
  {
    icon: Lightbulb,
    title: 'Supervisor Suggestion',
    description:
      'Explore relevant supervisors and project ideas.',
  },
  {
    icon: Briefcase,
    title: 'Project Management',
    description:
      'Track team progress and evaluations.',
  },
];

// University Campus Image
const campusImage =
  'https://cdn.discordapp.com/attachments/1175473010371731597/1579325953732120596/31318029_616020358743877_4499721117283385344_n.jpg?ex=6b176d69&is=6b161be9&hm=c52df49007c89e9aa30a9dd5d582a49d90de6e5cfedc0167b1a791a950b20dd9&';

export default function Landing({ setPage }) {
  return (
    <div className="min-h-[calc(100vh-64px)] bg-white">

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#eaf3fc] via-[#f4f8fc] to-[#dcecfb]">

        <div className="mx-auto grid max-w-7xl items-center gap-6 px-6 py-16 md:grid-cols-2 md:px-12">

          {/* Hero Content */}
          <div className="relative z-10">

            <Pill tone="blue">
              JUST • Graduation Project Platform
            </Pill>

            <h1 className="mt-5 max-w-xl text-4xl font-extrabold leading-tight tracking-tight text-navy md:text-5xl">
              Find Your Graduation
              <br />
              Project Team
            </h1>

            <p className="mt-4 max-w-lg text-base leading-7 text-slate-700">
              AI-powered matching to help you find the right teammates,
              teams, projects, and supervisor.
            </p>

            {/* Hero Actions */}
            <div className="mt-7 flex flex-wrap gap-3">

              <Button onClick={() => setPage('Register')}>
                Get Started
                <ArrowRight size={16} />
              </Button>

              <Button
                kind="outline"
                onClick={() => setPage('Dashboard')}
              >
                Explore Demo
              </Button>

            </div>

            {/* Platform Highlights */}
            <div className="mt-9 flex flex-wrap gap-6 text-xs font-semibold text-navy">

              <span>
                ✓ Explainable AI matching
              </span>

              <span>
                ✓ Student-controlled requests
              </span>

            </div>

          </div>

          {/* Hero Image */}
          <div className="relative">

            <div className="absolute inset-4 rounded-full bg-blue-200/40 blur-3xl" />

            <div className="relative rounded-2xl border border-white/70 bg-white/50 p-3 shadow-xl">

              <img
                className="h-64 w-full rounded-xl object-cover md:h-80"
                src={campusImage}
                alt="University campus architecture"
              />

              {/* Image Caption */}
              <div className="absolute bottom-7 left-7 rounded-xl bg-white/90 px-4 py-3 shadow-lg">

                <div className="text-xs font-bold text-navy">
                  Build your team. Build your future.
                </div>

                <div className="text-[10px] text-slate-500">
                  Jordan University of Science and Technology
                </div>

              </div>

            </div>

          </div>

        </div>

      </section>

      {/* Platform Features Section */}
      <section className="mx-auto grid max-w-7xl gap-4 px-6 py-8 md:grid-cols-4 md:px-12">

        {platformFeatures.map((feature) => {
          const Icon = feature.icon;

          return (
            <Card
              key={feature.title}
              className="p-5"
            >

              <Icon
                className="mb-4 text-gold"
                size={28}
              />

              <h3 className="font-bold text-navy">
                {feature.title}
              </h3>

              <p className="mt-2 text-xs leading-5 text-slate-500">
                {feature.description}
              </p>

            </Card>
          );
        })}

      </section>

    </div>
  );
}
