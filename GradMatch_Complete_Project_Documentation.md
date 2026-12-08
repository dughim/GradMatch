# GradMatch — Complete Project Documentation

> Source review date: 8 December 2026. This report describes the checked-in front-end source and configuration. It distinguishes code-backed behavior from demo records and design guidance. The project was not modified except for adding this documentation file.

## 1. Project overview

GradMatch is a React prototype for helping university students form graduation-project teams and helping academic staff oversee those teams. It addresses the coordination problem of students finding compatible collaborators, discovering existing teams with open capacity, and managing team formation while supervisors and department administrators monitor assignments and progress.

The intended users are students, supervisors, and department administrators. Students create or update academic profiles, explore student/team matches, and manage teams and requests. Supervisors review assigned teams, their members, and evaluation assignments. Department admins inspect and edit student/team/supervisor records, assign supervisors, and view department summaries.

The distinguishing product idea is a recommendation- and preference-oriented team formation workflow: compare student profiles, show reasons for compatibility, distinguish team visibility from recruiting status, and preserve student choice instead of automatically grouping students. In this code, recommendation scores are seeded demo data; there is no AI inference service.

At runtime, Vite serves a single React application. `App.jsx` stores the current role/page and mutable demo records; it chooses a page component and passes shared records and handlers down. `AppLayout` renders the shared header, role-specific sidebar, main content, and prototype footer. Changes are React state changes in one browser session.

## 2. Technology stack

| Technology | Evidence and use |
|---|---|
| JavaScript / JSX | All application logic and UI under `src/`; ES modules (`package.json` has `type: module`). |
| React 18 | `react`, `react-dom`; functional components and hooks (`useState`, `useMemo`, `useEffect`). |
| Vite 6 | Dev server, React plugin and production build (`vite.config.js`; scripts in `package.json`). |
| Tailwind CSS 3 | Utility classes, custom theme tokens and component-layer classes (`tailwind.config.js`, `postcss.config.js`, `src/style.css`). |
| Lucide React | `lucide-react` supplies the outline icon set used in navigation, actions, and forms. |
| Inter | Loaded from Google Fonts by `index.html`, with system sans-serif fallback. Network access is therefore needed for the remote font; the fallback remains available. |
| Routing | No React Router or URL route table is present. Navigation is a `page` string in `App.jsx`, changed by callbacks. The browser URL generally remains `/`. |
| State | React local state held at the `App` root, plus transient component state. No Redux, Context provider, or external state library is present. |
| Persistence/backend | No API client, server, database, or authentication provider is present. Demo records are initialized from `src/data/demoData.js`; changes are in-memory and reset on reload. |
| Testing | No test script or test files were found in the project file listing. `npm run build` is the configured verification command. |

Direct dependencies: `@vitejs/plugin-react`, `vite`, `react`, `react-dom`, and `lucide-react`. Development dependencies: `tailwindcss`, `postcss`, and `autoprefixer`. There is no chart library: analytics visualizations are built with ordinary React markup/CSS bars.

## 3. Project structure

```text
.
├── index.html
├── package.json / package-lock.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── README.md
├── FIGMA_HANDOFF.md
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── style.css
    ├── data/demoData.js
    ├── components/
    │   ├── layout/{AppLayout,Header,Sidebar}.jsx
    │   ├── ui/index.jsx
    │   └── shared/{AuthForm,PlaceholderView,RoleDashboardView,
    │       StudentEditModal,StudentProfileModal,SupervisorEvaluationModal,
    │       SupervisorTeamDetailsModal}.jsx
    └── pages/
        ├── Landing,Login,Register,ProfileWizard,Dashboard,Profile
        ├── FindTeammates,FindTeams,CreateTeam,TeamDetails,MyTeam,MyTeams,MyRequests
        ├── SupervisorDashboard,SupervisorProfile,SupervisorProfileWizard,
        │   SupervisorEvaluations,Evaluations,Recommendations,ProjectIdeas
        └── AdminDashboard,Students,Teams,Supervisors,Analytics,Settings
```

There are no `assets/`, `hooks/`, `context/`, or `utils/` directories in the current source tree. No local image asset directory appears in the listing; branding includes text and Lucide icons. `dist/` and `node_modules/` exist locally but are generated/dependency folders and are ignored by `.gitignore`.

### Root and configuration files

- `index.html`: Vite HTML shell, page title, viewport metadata, Inter font links, `#root`, and `/src/main.jsx` module entry.
- `package.json`: project metadata and `dev`, `build`, `preview` scripts plus package versions.
- `package-lock.json`: npm dependency lock.
- `vite.config.js`: Vite configuration with `@vitejs/plugin-react`.
- `tailwind.config.js`: source scan paths, GradMatch colors (`navy`, `navy2`, `gold`, `canvas`, `skysoft`) and `soft` shadow.
- `postcss.config.js`: Tailwind and Autoprefixer plugins.
- `.gitignore`: excludes `node_modules`, `dist`, and environment files.
- `README.md`: install/run steps and prototype limitations/product rules.
- `FIGMA_HANDOFF.md`: design tokens, interaction principles, suggested components, screen inventory, and Figma flow guidance. It is a design handoff, not evidence that every listed Figma screen/flow exists in React.

### Source files

- `src/main.jsx`: creates the React root, wraps `<App />` in `React.StrictMode`, and imports global CSS.
- `src/App.jsx`: application coordinator. It initializes role/page and demo state, derives selected/current records, defines domain handlers, dispatches page components, and passes common layout props.
- `src/style.css`: Tailwind layers, base styles, design tokens and reusable `gm-*` component classes (buttons, controls, navigation, cards, pills, tables).
- `src/data/demoData.js`: initial people, teams, supervisor profiles, evaluation assignments and current student identifier; team members are seeded from people using `personById`/`teamMember`.
- `src/components/layout/AppLayout.jsx`: top-level shell; chooses full-width public/auth layout versus portal shell, renders Header/Sidebar and footer, tracks mobile sidebar visibility.
- `Header.jsx`: brand, horizontal role navigation, role selector, university branding and mobile menu control.
- `Sidebar.jsx`: role-specific navigation sets and supervisor count badges; fixed responsive sidebar.
- `components/ui/index.jsx`: shared `Button`, `IconButton`, `NavItem`, `HeaderLink`, `TabButton`, `Pill`, `StatusBadge`, `Card`, `CardButton`, `Field`, `Input`, `Select`, `Textarea`, `Checkbox`, `Radio`, `MetricCard`, `Avatar` primitives.
- `components/shared/AuthForm.jsx`: shared login/register form behavior; routes to profile wizard and receives the current demo profile.
- `RoleDashboardView.jsx`: reusable role dashboard card shell for legacy/simple role workspaces.
- `PlaceholderView.jsx`: generic placeholder panel used for unfinished/simplified sections.
- `StudentProfileModal.jsx`: student detail dialog with contact/profile information and optional edit action.
- `StudentEditModal.jsx`: admin student edit form.
- `SupervisorEvaluationModal.jsx`: rubric scoring and feedback dialog.
- `SupervisorTeamDetailsModal.jsx`: team overview/member tabs and student detail drill-in.

## 4. Application architecture and data sharing

1. Vite loads `index.html`; its module script loads `src/main.jsx`.
2. `main.jsx` imports the CSS and renders `App`.
3. `App` initializes the demo state from `demoData.js`: cloned people and team/member records, supervisors, evaluation records, empty request collections/activity log, and selected team.
4. `App` derives `currentStudent` using `currentStudentId`, resolves `currentSupervisor` by the seeded supervisor ID, enriches teams with supervisor objects, derives that supervisor’s teams and evaluation rows, and calculates pending evaluation count.
5. A `page` string selects the page JSX; `role` controls header/sidebar menus and some role-specific page variants. The header role selector changes role and resets to that role’s dashboard.
6. Page components receive data as props and callbacks for changes. For example, student profile saves call `updateStudent`; create-team submits call `createTeam`; Admin assignment controls call `assignSupervisor`; evaluation submit calls `submitEvaluation`.
7. State updates in `App` are reflected in mounted pages using the same props. This is single-session synchronization only; React state does not persist or synchronize between users/devices.

There is no route guard or real authorization. Role choice is a prototype selector. Direct URL routing/deep links are not implemented. `setPage` changes in-app view state, not the browser pathname.

## 5. Roles and permissions as implemented

### Student

The Student portal is the default role. Its sidebar includes Home, Find Teammates, Find Teams, My Requests, My Team, and Profile. The student record is Mohammad Al Dughim (`current-student`). The UI offers demo login/register and profile completion; these are not credential-backed authentication. Students can browse peers and teams, inspect profile/team details, send match requests, join eligible public teams, submit requests for eligible Invite Only teams, create a team, update the selected team, and leave it. Private or non-recruiting/full teams have no join/request action in the Find Teams experience.

### Supervisor

Supervisor sidebar: Supervisor Dashboard, My Teams, Evaluations, Profile. The configured supervisor is **Dr. Tareq Al-Omari**, email `t.alomari@just.edu.jo`, default project work type `Application`, with seeded research interests. The profile can be edited through a wizard. The dashboard shows supervised-team count/workload and evaluation counts. Supervisors view assigned team details/member profiles and review assigned evaluation records. The app fixes this role to the one selected supervisor record; there is no switcher.

### Department Admin

Admin sidebar: Admin Dashboard, Students, Teams, Supervisors, Analytics. Unlike the other roles, the Admin pages expose management controls: inspect/search/filter people and teams, view student profiles, edit student records, edit team records, and assign/unassign a supervisor. The dashboard and analytics derive counts from the shared in-memory records. There is no server-side permission enforcement; this is UI role separation only.

Other simplified pages (`Recommendations`, `ProjectIdeas`, generic `Evaluations`, `Settings`) exist as role-aware pages/placeholders, but are not all present in the current sidebar. Do not assume the design handoff’s proposed features are implemented just because a name appears in that document.

## 6. Page-by-page reference

### Student and public pages

| Page/file | Purpose, content, interactions, data and navigation |
|---|---|
| `Landing.jsx` | Public full-width hero/intro with JUST branding and CTA actions; routes to Register or the demo Dashboard. Uses shared Button and demo-facing text. |
| `Login.jsx` + shared `AuthForm.jsx` | Login form prefilled with current student university ID/email; password is blank. Submit is demo navigation to Profile Wizard, not credential validation. Toggle to Register. No authentication service. |
| `Register.jsx` + `AuthForm.jsx` | Prefills university ID, full name and email from current student. Submit updates that same current student record and moves to Profile Wizard. No account is persisted or created server-side. |
| `ProfileWizard.jsx` | Three-step student profile form: basic/academic details, skills/interests/preferences, summary. Uses controlled local form state; save invokes `onSave` and returns to Dashboard. Validation is limited (email check gates progression from step one); no backend. |
| `Dashboard.jsx` | Student welcome/profile summary, completion indication, matching profile and navigation cards/next steps. Data comes from `currentStudent`; cards navigate to other pages. Completion is presentation logic, not a server status. |
| `Profile.jsx` | Displays current student information and opens profile wizard/edit flow; saves through App’s `updateStudent`. |
| `FindTeammates.jsx` | Search and sort (`Best Match`/name), ranked student cards with match percentage/reason and View Profile modal; Send Match Request appends a request in App state. Current student is filtered out. Scores and explanations are seeded in demo data rather than computed by an AI service. |
| `StudentProfileModal.jsx` | Shared student profile dialog: bio, academic/profile attributes and contact links/icons where available; optional edit action for admin context. Close via button/backdrop (and supported keyboard behavior in modal usages). |
| `FindTeams.jsx` | Search/filter team cards; shows domain, description, members/capacity, visibility/status and supervisor. View Team selects the actual ID and opens Team Details. Public recruiting teams get Join Team; Invite Only recruiting teams get Request to Join; private/full/non-recruiting teams do not get join controls. |
| `CreateTeam.jsx` | Team creation form with name/domain/description/visibility/capacity and optional invite field. `onCreate` creates a team with current student as leader, default recruiting status, generated tags and no supervisor; routes to My Team. Invite field is prototype-level and does not create a separate invitation workflow. |
| `TeamDetails.jsx` | Selected team details with Overview and Members tabs; receives `teams` and `teamId`, so details are sourced from shared team state. Navigation comes from Find Teams. Read-only detail page. |
| `MyTeam.jsx` | Selected team overview, member list, status, visibility and supervisor; edit settings/team fields and leave action. Edits call shared update handler; leave removes current student and may promote a new leader. |
| `MyRequests.jsx` | Incoming/outgoing and request-kind filters; displays member match requests and team join requests from in-memory collections. A request can be displayed/filtered; there is no server notification or cross-user queue. |

### Supervisor pages

| Page/file | Purpose and actions |
|---|---|
| `SupervisorDashboard.jsx` | Dr. Tareq’s workload and team/evaluation metric cards plus workspace links; props are derived from shared teams/evaluation data. No profile selector. |
| `SupervisorProfile.jsx` | Shows academic/contact profile and `Edit Profile` action. Data is the shared supervisor record. |
| `SupervisorProfileWizard.jsx` | Three-step edit flow for basic information, academic profile and summary; save calls `updateSupervisor`, returning to Profile. Form validation is local. |
| `MyTeams.jsx` | Lists supervisor-assigned teams with domains, descriptions, tags and capacities. Opens `SupervisorTeamDetailsModal` on team/member actions. |
| `SupervisorTeamDetailsModal.jsx` | Description and members tabs; member table includes student details and View profile opens `StudentProfileModal`. Data comes from selected shared team. |
| `SupervisorEvaluations.jsx` | All/Pending/Submitted filters and assignment table. Evaluate Project opens `SupervisorEvaluationModal`; submitted entries can be viewed. |
| `SupervisorEvaluationModal.jsx` | Rubric (criteria max 10,12,10,8; total 40), half-point clamping, feedback textarea, submit/close. Submitted evaluations are read-only. Submit updates the matching evaluation in App state. |
| `Evaluations.jsx` | Generic role-dependent evaluations page/placeholder; Supervisor’s active sidebar route uses `SupervisorEvaluations.jsx` instead. |

### Department Admin pages

| Page/file | Purpose and actions |
|---|---|
| `AdminDashboard.jsx` | Counts registered students, supervisors, teams, students without teams, recruiting/full teams, unassigned teams, requests and pending evaluations; management workspace links and recent activity. Counts derive from props. |
| `Students.jsx` | Search by name/ID and filter student records; shows academic profile/team status/activity; profile dialog and edit dialog. Deactivate toggles `active`; edits use `updateStudent`, which also replaces that person’s embedded team-member snapshots. |
| `Teams.jsx` | Search/filter teams, list members/capacity/visibility/status/supervisor, inspect details and edit team data; assignment selector calls `assignSupervisor`. Member details can open profile dialog. Updates are checked against team capacity in App. |
| `Supervisors.jsx` | Search and inspect supervisor cards/profiles and assignments; supervisor assignment controls update team supervisor IDs. Profile edit updates shared supervisor state. |
| `Analytics.jsx` | Data-derived student year/team distribution, team domains/capacity/recruiting and supervisor workload/evaluation counts. Uses local bar-list UI, not a charting dependency. |

### Other routed modules and shared UI

- `Recommendations.jsx`, `ProjectIdeas.jsx`, and `Settings.jsx` are standalone role-aware pages; verify their actual file contents before extending them. They are not in the primary role sidebars. Treat these as limited/demo surfaces rather than assuming the Figma checklist’s broader recommendation and project-review flows.
- `RoleDashboardView.jsx` is a reusable card-based role workspace component; current page routing primarily selects dedicated dashboards.
- `PlaceholderView.jsx` renders a generic placeholder/empty module.
- `components/ui/index.jsx` owns shared primitives; `style.css` defines the shared styling classes and the theme tokens.
- `Header.jsx` and `Sidebar.jsx` own navigation links; exact menu visibility depends on the selected role.

## 7. Core business logic

### Student matching and match requests

`FindTeammates.jsx` filters the `people` prop by search and sorts by the selected sort mode; seeded `match` and `reason` fields provide displayed match percentages/explanations. There is no matching algorithm service and no inference/model call. Skills/interests/preferences appear in profile data, but numeric match values are not recalculated from those fields in App. Sending a request stores the target person ID in `requests`; `MyRequests` reads it. There is no acceptance backend or notification.

### Team formation

`demoData.js` seeds exactly three teams:

| Team | Members | Size | Visibility/status | Supervisor |
|---|---|---:|---|---|
| AI Healthcare Team | Taima Talafha (leader), Zain Talafha | 4 | Public / Recruiting Members | Dr. Tareq Al-Omari |
| Smart Education Team | Bassam Omari (leader), Ahmad Azzam | 3 | Invite Only / Recruiting Members | Dr. Tareq Al-Omari |
| Secure Campus Team | Taima Talafha, Zain Talafha, Mohammad Al Dughim (leader), Ayham Abdallat | 4 | Private / Full | Dr. Tareq Al-Omari |

The seed relationships are made by copying student objects into team members at initialization. `createTeam` makes a new team with current student as leader. `joinPublicTeam` checks public visibility, recruiting status, non-membership and capacity; adds the current student and marks Full if capacity is reached. `requestToJoinTeam` accepts only Invite Only recruiting teams under capacity and records team ID in `teamRequests`; it does not immediately add the student. Private teams cannot be requested via this handler. `updateTeam` enforces capacity and derives Full/recruiting status when sizes change. `leaveTeam` removes current student, promotes a first member if leader left, and reopens a formerly full team if a seat becomes available.

Team visibility and recruiting status are separate fields. `FindTeams` exposes actions based on them. Team creation's invite field does not implement invitations. No general multi-student invite acceptance flow is present.

### Supervisor assignment

Assignments are manual through Admin controls. Team records carry `supervisorId`; `teamsWithSupervisor` enriches them by resolving current supervisor records. Supervisor pages filter by this ID. No automatic supervisor matching/recommendation implementation was found. Assignment counts and admin reports are derived from this relationship.

### Evaluations and reporting

Three evaluation records (`EV-201` through `EV-203`) link team and supervisor IDs, status, score, rubric and feedback. The modal clamps each rubric score to its maximum and rounds to half points; submit writes the aggregate and status `Submitted` into in-memory evaluation state. Dashboard and Analytics compute pending/submitted counts from those records. These are demo evaluations, not official submissions or institutional records.

## 8. Data model and exact demo records

### Student/person object

Fields used include `id`, `universityId`, `name`, `major`, `year`, `gpa`, `workType`, `skills[]`, `interests[]`, `preferences`, `bio`, `email`, `phone`, `match`, `reason`, and `active`. Six seeded people: Ayham Abdallat, Taima Talafha, Zain Talafha, Ahmad Azzam, Bassam Omari, and Mohammad Al Dughim. Mohammad is `current-student` with university ID `168946`, GPA `3.4`, work type `Application`, and university email `mialdoghim23@cit.just.edu.jo`. Bassam’s seeded interests/preferences specify Digital Image Processing and image-processing applications.

### Supervisor object

Fields include `id`, `name`, `email`, `phone`, `department`, `academicPosition`, `specialization`, `workType`, `skills`, `interests`, `researchInterests`, `preferences`, and `biography`. Five records exist: Dr. Tareq Al-Omari plus Dr. Mahmoud Al-Ayyoub, Dr. Samer Samarah, Dr. Rasha Obeidat, and Dr. Yaser Jararweh. The latter four are mostly placeholder records with missing email/profile values. Current assignments all point to Dr. Tareq in the initial records.

### Team object

Fields include `id`, `name`, `domain`, `members[]` (student fields plus `role`), `size`, `status`, `visibility`, `tags[]`, `description`, and `supervisorId`. A team leader is a member role string, not a separate leader ID.

### Other entities

- Student match requests: `requests` is an array of target student IDs; there is no explicit request object/status/timestamp in this state.
- Team join requests: `teamRequests` is an array of team IDs; no requester/status record or admin approval queue is modeled.
- Evaluations: `{id, teamId, supervisorId, status, score, rubric:{c1,c2,c3,c4}, feedback}`.
- Activity: `activityLog` entries `{id,message,timestamp}`; capped at eight entries in `recordActivity`.
- There is no separate Admin entity. Admin is a selected UI role.

## 9. Synchronization and persistence limits

Profile, teams, supervisors, requests, evaluation entries, and activity are held in `App` React state. Route/page changes retain that state while the application stays mounted. Some seed team members are copies of people, so `updateStudent` explicitly updates matching embedded member copies to keep them aligned. Team pages/Admin pages/Supervisor pages receive the same current team array or derived team view.

No localStorage, sessionStorage, API, database, or backend integration was found. Refreshing resets state to demo defaults; separate browsers/users/devices do not synchronize. This app must not be described as providing real authentication, authorization, durable records, or multi-user collaboration.

## 10. UI/UX and design system

The design is a JUST-inspired academic portal: navy `#0F2942`, secondary navy `#1B365D`, gold around `#F5B800` (Tailwind token; handoff notes also list `#FFC107`), light canvas `#F4F6F9`, white cards, slate borders/text, Inter typography. Tailwind config provides `soft` shadow `0 2px 8px rgba(15,41,66,.08)`.

`style.css` defines `gm-button*`, `gm-nav-item*`, `gm-header-link`, `gm-tab-button*`, `gm-card`, `gm-control`, `gm-textarea`, `gm-pill`, and `gm-table`. `components/ui/index.jsx` provides reusable React wrappers/variants. Lucide icons use a consistent outline style. The header includes GradMatch wordmark, role selector and JUST label; sidebars share layout and gold active state while link sets differ per role. `AppLayout` uses a fixed 13rem sidebar on desktop, sticky header, responsive mobile menu, and a centered `max-w-6xl` portal content frame; public/auth pages use full-width shell. Forms/tables/dialogs share UI patterns but some page-specific Tailwind classes remain, so pixel-identical implementation is not guaranteed.

## 11. Main user workflows

1. **Student entry:** Landing → Register or Login → Profile Wizard → save → Dashboard. Login/register are demo transitions; no credentials are checked.
2. **Peer match:** Dashboard → Find Teammates → search/sort → View Profile → Send Match Request → My Requests. Request is a local ID entry.
3. **Create team:** Dashboard → Create a Team → submit → My Team. Creator becomes leader; team is recruiting, public/private/invite-only per selected value, and has chosen size.
4. **Join public team:** Find Teams → View Team or Join Team. A valid join adds current student and updates capacity/status in shared state.
5. **Invite-only request:** Find Teams → Request to Join → My Requests. State records a team ID; no backend approval process is implemented.
6. **Admin management:** change role to Admin → Students/Teams/Supervisors. Search/view/edit; supervisor assignment updates a team’s supervisor ID; Analytics reflects current in-memory records.
7. **Supervisor review:** change role to Supervisor → Dashboard → My Teams → team/member modal; or Evaluations → open rubric → edit scores/feedback → Submit Evaluation. State updates the in-memory evaluation record.

## 12. Implementation status

| Feature | Status | Reason/limit |
|---|---|---|
| React/Vite application shell and role/page navigation | Fully Implemented (prototype) | Page state and role menus work in the client; no URL router or authorization. |
| Student default demo profile and profile editing | Fully Implemented (session prototype) | Shared React state updates pages; refresh resets to seed. |
| Login/register | UI Only / Demo | Prefilled forms and navigation; no password validation, credential system, or account backend. |
| Student matching | Partially Implemented | Search/sort/modal/request actions exist; scores/reasons are static seed fields. |
| Match-request lifecycle | Partially Implemented | Request IDs display/filter locally; no receiver workflow, persistence, notifications or server. |
| Team creation | Partially Implemented | Creates local team and routes to My Team; invitation field does not dispatch invitations. |
| Public team join | Fully Implemented (session prototype) | Checks visibility/status/capacity and updates member/status state. |
| Invite-only request | Partially Implemented | Records team ID locally; no real request object, approval action or cross-user visibility. |
| Private team protection | Fully Implemented in Find Teams handler | Private team has no join/request control; join handler itself accepts only public teams. No backend permission boundary. |
| My Team edit/leave | Partially Implemented | State handlers exist; no persistence and no multi-user conflict rules. |
| Admin student/team/supervisor pages | Partially Implemented | Search, detail and edit/assignment UI exists over local state; no durable record management or server authorization. |
| Admin dashboard and analytics | Fully Implemented (derived demo metrics) | Counts derive from current arrays; inputs are illustrative seed data. |
| Supervisor assigned teams/profile | Partially Implemented | One profile and shared assignments; incomplete supervisor records and no backend. |
| Evaluation rubric | Partially Implemented | Local rubric validation/submission and display work; not an official review workflow. |
| Recommendations/project ideas/settings | UI Only / Demo or placeholder | Inspect relevant page file before building on it; no matching engine or service implied. |
| Real authentication, database, API, durable state, notifications, multi-user sync | Not Implemented | No backend/service configuration or browser persistence found. |
| Deployment provider configuration | Unknown / Requires Verification | No Vercel/GitHub Actions deployment config was found in listed files; hosting target is unspecified. |

## 13. Important implementation details

Key App handlers: `updateStudent`, `createTeam`, `joinPublicTeam`, `requestToJoinTeam`, `updateTeam`, `leaveTeam`, `assignSupervisor`, `updateSupervisor`, `submitEvaluation`, and `recordActivity`. Important derived values: `currentStudent`, `currentSupervisor`, `teamsWithSupervisor`, `supervisedTeams`, `supervisorEvaluations`, and `pendingEvaluationsCount`.

The app uses callbacks to keep page components decoupled from root state. Examples: `CreateTeam` gets `onCreate`; `FindTeams` gets `onViewTeam`, `onJoinTeam`, `onRequestJoin`; `Students` gets `onUpdateStudent`; `Teams`/`Supervisors` receive shared arrays and assignment callbacks; evaluation pages get `onSubmitEvaluation`. Forms mostly use controlled React state and submit handlers; there is no form library.

Potential consistency risks: teams embed member copies rather than IDs; `updateStudent` synchronizes those copies but other code that mutates records must do likewise. Request arrays contain IDs only. Page strings are manually maintained in App/Header/Sidebar, so renaming a page needs coordinated updates. Several pages have an active UI state that is local to the component, so it resets when the page unmounts.

## 14. Running and deployment

Requirements: Node.js 18+ per `README.md` and npm. From the project root:

```sh
npm install
npm run dev
npm run build
npm run preview
```

`npm run dev` starts Vite and prints a local URL. `npm run build` creates `dist/`; `npm run preview` serves that output for local review. No required environment variables were found; `.env*` is ignored. No deployment adapter, Vercel config, GitHub workflow, server endpoint, or database configuration appeared in the project file listing. Static hosting can serve the Vite build, but production use of the workflows would require backend/auth/persistence services and appropriate security controls.

## 15. Known limitations and recommended next steps

### Existing limitations

- All persistence is in-memory. Refresh loses edits, requests, new teams, and evaluations.
- Login/register do not authenticate; role selector is not authorization.
- Match percentages are demo values, not a live scoring function.
- Match/team requests are reduced to IDs and lack requester, status lifecycle, timestamps, and acceptance/rejection handling.
- Team member records are denormalized copies; current student update handler repairs copies, but this remains a maintenance risk.
- Demo data includes placeholder/missing fields for several people/supervisors.
- `README.md` and `FIGMA_HANDOFF.md` describe intended flows/screens beyond what React currently implements; use source as the authority.
- No test/lint scripts or automated test files are present in the current listing.

### Future improvements (not implemented)

- Define backend API/data contracts and persistent relational records before adding multi-user synchronization.
- Add real authentication and server-enforced role permissions; do not rely on a client role selector for access control.
- Normalize team membership by student IDs and derive member profiles from the people store.
- Model requests/invitations as records with actors, timestamps, status and authorization checks.
- Document the matching formula and compute explanations from profile data, or integrate a genuine recommendation service.
- Add form validation, error states, tests for capacity/visibility/status transitions, and route coverage.
- Decide deployment target and add only the relevant deployment configuration after architecture review.

## 16. Complete file reference

### Entry, data, and styling

| Path | Responsibility / inspect when… |
|---|---|
| `src/main.jsx` | React bootstrapping and global CSS entry. |
| `src/App.jsx` | Page dispatch, role selection, shared state and business handlers; inspect for cross-page behavior/data changes. |
| `src/data/demoData.js` | Seed people/teams/supervisors/evaluations; inspect before changing demo identity, memberships or defaults. |
| `src/style.css` | Base styles and reusable design classes; inspect for global visual consistency changes. |
| `tailwind.config.js` | Theme tokens and Tailwind scanning. |
| `index.html` | App mount, page title and font loading. |
| `package.json` | Dependencies and available npm commands. |

### Layout and shared components

| Path | Responsibility / inspect when… |
|---|---|
| `src/components/layout/AppLayout.jsx` | App shell and responsive content/sidebar geometry. |
| `src/components/layout/Header.jsx` | Role change, top navigation and branding. |
| `src/components/layout/Sidebar.jsx` | Role page access/menu destinations. |
| `src/components/ui/index.jsx` | Shared React UI primitives/variants. |
| `src/components/shared/AuthForm.jsx` | Login/register behavior and demo profile prefill. |
| `src/components/shared/RoleDashboardView.jsx` | Shared role workspace card UI. |
| `src/components/shared/PlaceholderView.jsx` | Generic placeholder UI. |
| `src/components/shared/StudentProfileModal.jsx` | Student detail display/contact actions. |
| `src/components/shared/StudentEditModal.jsx` | Admin student edit form. |
| `src/components/shared/SupervisorEvaluationModal.jsx` | Evaluation rubric and submit interaction. |
| `src/components/shared/SupervisorTeamDetailsModal.jsx` | Supervisor team/member inspection. |

### Pages

| Path | Main responsibility |
|---|---|
| `src/pages/Landing.jsx` | Public landing/entry CTAs. |
| `src/pages/Login.jsx`, `Register.jsx` | Auth page wrappers around AuthForm. |
| `src/pages/ProfileWizard.jsx` | Student profile completion/edit steps. |
| `src/pages/Dashboard.jsx` | Student dashboard. |
| `src/pages/Profile.jsx` | Student profile display/edit entry. |
| `src/pages/FindTeammates.jsx` | Peer search, sorting, profile modal and match request. |
| `src/pages/FindTeams.jsx` | Team discovery and visibility-specific actions. |
| `src/pages/CreateTeam.jsx` | Team creation form. |
| `src/pages/TeamDetails.jsx` | Selected team details/tabs. |
| `src/pages/MyTeam.jsx` | Current selected team settings and leave flow. |
| `src/pages/MyRequests.jsx` | Local member/team request lists. |
| `src/pages/SupervisorDashboard.jsx` | Supervisor overview and workspace navigation. |
| `src/pages/SupervisorProfile.jsx`, `SupervisorProfileWizard.jsx` | Supervisor profile display and edit. |
| `src/pages/MyTeams.jsx` | Supervisor-assigned team listing. |
| `src/pages/SupervisorEvaluations.jsx` | Supervisor evaluation assignment list/filters. |
| `src/pages/Evaluations.jsx` | Generic non-supervisor evaluations surface. |
| `src/pages/AdminDashboard.jsx` | Admin overview and activity. |
| `src/pages/Students.jsx` | Admin student management. |
| `src/pages/Teams.jsx` | Admin team management/assignment. |
| `src/pages/Supervisors.jsx` | Admin supervisor profile/assignment management. |
| `src/pages/Analytics.jsx` | Department aggregate reports. |
| `src/pages/Recommendations.jsx`, `ProjectIdeas.jsx`, `Settings.jsx` | Additional role-aware prototype modules; inspect individually before assuming workflow completeness. |

### Configuration and handoff

`vite.config.js` configures Vite/React; `postcss.config.js` enables Tailwind/Autoprefixer; `README.md` covers local run instructions and demo limitations; `FIGMA_HANDOFF.md` records intended design/flows but is not the implementation contract.

## AI Assistant Handover – Essential Context for Future Development

GradMatch is a React 18 + Vite 6 + Tailwind 3 front-end prototype for graduation-project teammate discovery, team formation and academic oversight at JUST. It has Student, Supervisor, and Admin role views. Use `src/App.jsx` as the central state/page coordinator and `src/data/demoData.js` as the seed source. Navigation is a string state, not a router. Shared state is in-memory React state; there is no backend, database, real authentication, authorization, durable persistence, or multi-device synchronization.

Student-facing pages: Landing, Login, Register, Profile Wizard, Dashboard, Profile, Find Teammates, Find Teams, Create Team, Team Details, My Team, and My Requests. The current student is Mohammad Al Dughim (`168946`). Peer match scores are static seeded values; requests are local IDs. Public recruiting teams can be joined immediately subject to capacity; Invite Only recruiting teams record a local request; Private teams cannot be joined through Find Teams. Three seed teams: AI Healthcare Team, Smart Education Team, Secure Campus Team.

Supervisor is fixed to Dr. Tareq Al-Omari (`supervisor-tariq-al-omari`). Supervisor pages show assigned teams, profiles and evaluation assignments. Evaluation rubric maxima are 10, 12, 10 and 8 (40 total); submission updates only in-memory state. Admin pages manage student/team/supervisor records, including manual team-supervisor assignment; analytics/dashboard figures derive from those current client arrays. The other four supervisor records are mostly placeholders.

Data updates should be implemented through App handlers and passed as props rather than creating conflicting page-local copies. Team members currently embed snapshots of student objects; `updateStudent` explicitly updates those snapshots. Preserve capacity/visibility/status checks in `joinPublicTeam`, `requestToJoinTeam`, `updateTeam` and `leaveTeam`. For shared visual changes, inspect `src/components/ui/index.jsx`, `src/style.css`, Header, Sidebar and AppLayout. For role destinations, update App page dispatch and Header/Sidebar consistently. For seed changes, update demoData and verify all derived counts.

Visual identity: navy `#0F2942`/`#1B365D`, gold `#F5B800`, light gray `#F4F6F9`, white cards, Inter, Lucide React. Do not infer a backend feature from a visible control or from `FIGMA_HANDOFF.md`; confirm its handler in source. Avoid describing seeded scores as AI-generated. `npm run dev`, `npm run build`, and `npm run preview` are the actual scripts. Keep this a prototype unless backend architecture is explicitly agreed. Any future production work should add server-side authorization, durable records, request lifecycle, validation, and tests as separate, explicit scope.
