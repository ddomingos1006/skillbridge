# SkillBridge — AI Micro-Internship Marketplace

A working MVP where companies post small 3-8 hour tasks and students apply, complete work, and earn a verified skills passport.

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:5000

## Demo Credentials

### Students (password: `demo123`)
| Username | Name | School |
|---|---|---|
| alex.chen | Alex Chen | University of Washington |
| maria.garcia | Maria Garcia | Stanford University |
| jordan.lee | Jordan Lee | MIT |
| priya.patel | Priya Patel | UC Berkeley |
| sam.washington | Sam Washington | Georgia Tech |

### Companies (password: `demo123`)
| Username | Company |
|---|---|
| techflow | TechFlow AI |
| greenleaf | GreenLeaf Analytics |
| quantumdata | QuantumData Labs |
| nextera | NextEra Design |
| skyline | Skyline Robotics |

### Admin
- Username: `admin` / Password: `admin123`

## Tech Stack

- **Frontend:** React + TypeScript + Tailwind CSS + shadcn/ui
- **Backend:** Express.js
- **Database:** SQLite (via Drizzle ORM + better-sqlite3)
- **Routing:** wouter with hash-based routing
- **Data Fetching:** TanStack Query

## Features

### Real (Fully Functional)
- User authentication (login/register with role-based routing)
- Student profile creation and editing
- Company task posting (title, description, category, skills, hours, bounty, deadline)
- Task browsing with AI-powered match scoring
- Application flow with cover notes
- Company applicant review with ranked match scores + explanations
- Student acceptance and rejection
- Work submission via URL + notes
- Company review with star ratings and feedback
- Skills Passport that updates automatically upon review
- Dark mode toggle
- Admin panel with user/task overview
- Seeded demo data (5 students, 5 companies, 10+ tasks, 3 completed with reviews)

### Mocked / Simplified
- **Auth:** Plaintext password comparison (no hashing, no sessions — state is in React context)
- **Payments:** Bounty amounts displayed but no Stripe integration (TODO)
- **Matching:** Deterministic keyword-overlap algorithm (no ML/AI) — transparent scoring
- **Email notifications:** Not implemented
- **File uploads:** Resume/avatar are URL fields, no actual upload
- **Stats on landing page:** Multiplied seed numbers for social-proof effect

## Data Model

| Table | Purpose |
|---|---|
| `users` | All accounts (students, companies, admin) |
| `student_profiles` | School, major, skills, courses, projects, bio |
| `company_profiles` | Company name, industry, description, size |
| `tasks` | Micro-internship postings |
| `applications` | Student applications with match scores |
| `submissions` | Completed work URLs and notes |
| `reviews` | Company ratings and feedback |
| `skills_passport_entries` | Verified completed tasks per student |

## Matching Algorithm (v1)

Transparent, deterministic scoring (0-100):
- **Skill overlap** (up to 50 pts): Fuzzy string match between student skills and task required skills
- **Course relevance** (up to 25 pts): Student courses that relate to task category or skills
- **Prior history** (up to 15 pts): 5 points per completed task
- **Category fit** (up to 10 pts): Student has skills in the task's category

Each score includes a human-readable explanation like:
> "Matched because of Skills: python, machine learning | Courses: CSE 446 Machine Learning | 1 completed task | Category fit: Machine Learning"

## File Structure

```
skillbridge/
├── client/
│   └── src/
│       ├── components/
│       │   ├── app-shell.tsx       # Nav bar with auth-aware links
│       │   └── ui/                 # shadcn/ui components
│       ├── lib/
│       │   ├── auth.tsx            # Auth context provider
│       │   ├── queryClient.ts      # TanStack Query config
│       │   └── utils.ts
│       ├── pages/
│       │   ├── landing.tsx         # Public landing page
│       │   ├── auth.tsx            # Login + Register
│       │   ├── student-dashboard.tsx
│       │   ├── student-profile.tsx
│       │   ├── company-dashboard.tsx
│       │   ├── task-detail.tsx     # Apply, submit, review
│       │   ├── skills-passport.tsx
│       │   ├── admin.tsx
│       │   └── not-found.tsx
│       ├── App.tsx                 # Router
│       └── index.css               # Theme / Tailwind
├── server/
│   ├── routes.ts                   # All API routes + seed data
│   ├── storage.ts                  # Database interface + Drizzle queries
│   └── index.ts                    # Express server
├── shared/
│   └── schema.ts                   # Drizzle schema (8 tables)
└── package.json
```

## Deployment

```bash
npm run build
NODE_ENV=production node dist/index.cjs
```

The SQLite database (`data.db`) is created and seeded automatically on first start.
