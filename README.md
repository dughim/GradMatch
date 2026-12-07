# GradMatch Interactive Prototype

## Run locally
1. Install Node.js 18+.
2. Unzip this project.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the localhost URL printed by Vite.

## Included
- React + Vite + Tailwind CSS
- Student landing, authentication, profile wizard, dashboard
- Find Teammates with search/filter/sort and match-request actions
- Find Teams with domain/status filters and join requests
- Create Team, Team Details tabs, My Team / illustrative Skill Gap
- My Requests
- Supervisor and Department Admin starter dashboards and module placeholders

## Product rules reflected in the prototype
- Recommendations are ranked and explainable.
- Students must explicitly send/accept requests.
- No automatic team grouping.
- Existing teams remain stable.
- Team visibility: Public, Private, Invite Only.
- Team recruitment status is separate from visibility.

## Important
This is a front-end prototype with local React state and illustrative demo data. It does not include authentication, a database, real AI inference, authorization, email notifications, or production APIs. Replace the demo data and handlers with your backend services before deployment.

## Figma handoff
Use the design tokens and 33-frame checklist in the accompanying blueprint. Suggested component naming:
`Button/Primary`, `Button/Secondary`, `Input/Default`, `Badge/Match`, `Badge/Recruiting`, `Card/Student`, `Card/Team`, `Navigation/SidebarItem`, `Navigation/Topbar`, `Stepper/Step`.
