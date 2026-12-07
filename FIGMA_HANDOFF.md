# GradMatch — Figma Handoff Blueprint

## Product interaction principles
- Recommendation-based matching with transparent explanations.
- Student consent is required before team formation.
- Never auto-group students.
- Existing teams remain stable.
- Matching layers: student ↔ student, student ↔ team, team ↔ project.
- Team visibility: Public / Private / Invite Only.
- Recruitment status is separate: Recruiting Members / Not Recruiting / Full.
- Team leaders manage invitations and join requests.
- Supervisor requests are approval-based.

## Design tokens

### Color
| Token | Hex |
|---|---|
| Primary Navy | #0F2942 |
| Secondary Navy | #1B365D |
| Action Gold | #F5B800 |
| Bright Gold | #FFC107 |
| Canvas | #F4F6F9 |
| Light Blue | #EAF3FC |
| Success | #16A34A |
| Recruiting Amber | #FDE68A |
| Primary Text | #101828 |
| Border | #D8E0EA |
| Muted Text | #667085 |
| White | #FFFFFF |

### Typography
Use Inter throughout.
| Style | Size | Weight |
|---|---:|---:|
| Display / Hero | 36 px | 700 |
| Page heading | 28 px | 700 |
| Section heading | 20 px | 650 |
| Card heading | 16 px | 600 |
| Body | 14 px | 400 |
| Labels | 12 px | 600 |
| Caption | 11 px | 400 |

### Spacing and geometry
- Base spacing unit: 4 px.
- Common gaps: 8, 12, 16, 24, 32 px.
- Card padding: 20–24 px.
- Card radius: 12 px; input radius: 7 px; button radius: 8 px.
- Border: 1 px solid #D8E0EA.
- Card shadow: 0 2px 8px rgba(15,41,66,.08).
- Desktop frame: 1440 × 1024; tablet: 1024 × 768; mobile: 390 × 844.
- Desktop topbar: 64 px; sidebar: 210 px.

## Auto Layout recipes
1. App Shell: vertical Auto Layout; Topbar fixed height; content row fills remaining height.
2. Content Row: horizontal Auto Layout; Sidebar fixed width; Main Content fills remaining width.
3. Page: vertical Auto Layout; 24 px section spacing; content cards use Fill container.
4. Card: vertical Auto Layout; 16 px gap; 20–24 px padding; 12 px radius.
5. Toolbar: horizontal Auto Layout; wrap filters on smaller breakpoints.
6. Student/Team result: horizontal Auto Layout; avatar fixed; details Fill; action column Hug.
7. Wizard: horizontal Stepper + content card; stack vertically on mobile.

## Component inventory and variants
- Button: Primary, Secondary, Outline, Ghost, Danger; Default, Hover, Disabled, Loading.
- Input: Default, Focus, Error, Disabled, With Icon.
- Select: Default, Open, Selected, Disabled.
- Match Badge: 70–79%, 80–89%, 90–100%, Low Confidence.
- Status Pill: Recruiting, Full, Private, Pending, Accepted, Rejected.
- Student Card: Default, Request Sent, Accepted.
- Team Card: Recruiting, Full, Private, Invite Only.
- Sidebar Item: Active, Inactive, Hover.
- Top Navigation: Default, Active.
- Profile Stepper: Incomplete, Current, Completed.
- Tabs: Overview, Members, Settings.
- Avatar: Image, Initials, Placeholder.
- Progress Bar: 0–100%.
- Skill Tag: Default, Selected, Missing.
- Request Card: Pending, Accepted, Rejected.
- Empty State: Default, Search Empty, No Requests.

## Screen checklist (33 frames)

### 01 — Foundations
1. Foundations / Tokens
2. Components / Library

### 02 — Authentication
3. Landing Page
4. Login
5. Create Account

### 03 — Student Profile
6. Profile Wizard / Basic Information
7. Profile Wizard / Skills
8. Profile Wizard / Interests
9. Profile Wizard / Preferences
10. Profile Wizard / Summary

### 04 — Student Portal
11. Student Dashboard
12. Find Teammates
13. Student Profile / Match Explanation
14. Find Teams
15. My Requests
16. My Team
17. Skill Gap Analysis
18. Profile
19. Settings

### 05 — Team Management
20. Create a Team
21. Team Details / Overview
22. Team Details / Members
23. Team Settings

### 06 — Supervisor Portal
24. Supervisor Dashboard
25. Supervisor Recommendations
26. Project Ideas / Research Topics
27. Project Details
28. Team Review / Student Progress
29. Rubric-Based Evaluation

### 07 — Department Admin
30. Admin Dashboard
31. Student / Team / Supervisor Management
32. Project Assignment and Evaluation Overview
33. Department Analytics

## Suggested Figma file organization
- 01 — Foundations
- 02 — Components
- 03 — Authentication
- 04 — Student Portal
- 05 — Team Management
- 06 — Supervisor Portal
- 07 — Admin Portal
- 08 — Prototype Flows

## Prototype flow connections
- Landing → Login / Register.
- Register → Profile Wizard → Student Dashboard.
- Dashboard → Find Teammates → Student Profile / Match Explanation → Send Request → My Requests.
- Dashboard → Find Teams → Team Details → Request to Join → My Requests.
- Dashboard → Create a Team → My Team → Team Settings.
- My Team → Skill Gap Analysis.
- Supervisor Dashboard → Recommendations / Project Ideas → Team Review → Evaluation.
- Admin Dashboard → Student / Team Management → Analytics.

## Responsive behavior
- Desktop: top navigation + persistent sidebar + multi-column cards.
- Tablet: sidebar may collapse to icon rail; filters wrap.
- Mobile: compact topbar, drawer navigation, single-column cards, stacked actions, stepper becomes horizontal/scrollable.

## Prototype data disclaimer
All names, match percentages, profile data, teams, and metrics in the React prototype are illustrative. Production matching, authentication, permissions, persistence, and evaluation workflows require backend integration.
