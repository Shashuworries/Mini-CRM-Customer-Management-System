<div align="center">

<img src="frontend/assets/banner.png" alt="Mini CRM banner" width="100%">

# 📇 Mini CRM – Customer Management System

**A web-based Customer Relationship Management (CRM) application that simplifies customer data management, lead tracking, and sales activities through a centralized, user-friendly dashboard.**

[![CI](https://github.com/Shashuworries/Mini-CRM-Customer-Management-System/actions/workflows/ci.yml/badge.svg)](https://github.com/Shashuworries/Mini-CRM-Customer-Management-System/actions)
![Tests](https://img.shields.io/badge/tests-22%20passing-22a559)
![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-f59e0b)
![License](https://img.shields.io/badge/License-MIT-blue)

[Features](#-key-features) · [Screenshots](#-screenshots) · [Quick start](#-getting-started) · [API](#-rest-api-reference) · [Tests](#-testing--quality) · [Changelog](CHANGELOG.md)

</div>

---

## 📖 Table of Contents
1. [Overview](#-overview)
2. [Key Features](#-key-features)
3. [Screenshots](#-screenshots)
4. [Architecture](#-architecture)
5. [Technology Stack](#-technology-stack)
6. [Core Modules](#-core-modules)
7. [Project Structure](#-project-structure)
8. [Getting Started](#-getting-started)
9. [Configuration](#-configuration)
10. [Database Design](#-database-design)
11. [REST API Reference](#-rest-api-reference)
12. [Security](#-security)
13. [Testing & Quality](#-testing--quality)
14. [Deployment](#-deployment)
15. [Troubleshooting](#-troubleshooting)
16. [Learning Objectives](#-learning-objectives)
17. [Future Enhancements](#-future-enhancements)
18. [Git & GitHub Workflow](#-git--github-workflow)
19. [Project Status](#-project-status)
20. [Author](#-author)

---

## 🔎 Overview
The Mini CRM project gives small businesses and individuals an organised platform to **manage customer information, monitor potential leads, and maintain customer relationships**.

It demonstrates the fundamentals of full-stack web development: client-server architecture, relational database design, CRUD operations, REST API integration, authentication, and interface design.

## ✨ Key Features
| Feature | Description |
|---|---|
| **Dashboard & Graphs** | Open pipeline, won revenue, customer count and win rate with animated counters, plus a 6-month lead activity line chart, a stage-mix donut chart, stage and lead-source bar charts. All charts are lightweight SVG with hover tooltips. |
| **Landing Page** | A calm, AssistFlow-inspired home page at `/` with an animated pipeline preview, features, FAQ and a one-click demo link. |
| **Pipeline (Kanban + List)** | Odoo-style control panel: search, kanban/list switch, ₹ totals on every column, drag-and-drop between stages. |
| **Follow-ups & Priority** | Give leads a follow-up date and up to three stars. Overdue and due-today leads are highlighted, and the dashboard lists what is due. |
| **Customer Management** | Add, view, update and delete customer records. Export all customers to CSV. |
| **Lead Management** | Track potential customers on a drag-and-drop board and move them between stages. |
| **Search & Filtering** | Find customers and leads instantly by name, email, phone or company. Leads can also be filtered by status through the API. |
| **Status Tracking** | Six stages: **New → Contacted → Qualified → Proposal → Won / Lost**. |
| **Database Integration** | All data is stored in a relational database with constraints and indexes. |
| **User Authentication** | Register and sign in securely. Passwords are hashed and sessions use JWT. Every user sees only their own data. |
| **Responsive Interface** | Sidebar on desktop, bottom navigation on mobile. Respects the "reduce motion" accessibility setting. |

## 🖼 Screenshots
Real screenshots of the running app (demo data).

### Landing page
![Landing page](screenshots/landing.png)

### Dashboard with graphs
![Dashboard](screenshots/dashboard.png)

### Sign in
![Login](screenshots/login.png)

### Customers
![Customers](screenshots/customers.png)

### Leads pipeline (drag cards between stages, click stars to set priority)
![Leads](screenshots/leads.png)

### Leads list view
![Leads list](screenshots/leads-list.png)

<details>
<summary>📱 Mobile view</summary>
<br>
<img src="screenshots/mobile-landing.png" alt="Mobile landing page" width="260"> <img src="screenshots/mobile.png" alt="Mobile dashboard" width="260">
</details>

## 🏗 Architecture
```mermaid
flowchart LR
    U([👤 User]) --> F["Frontend<br/>HTML · CSS · JS"]
    F -- "fetch + JWT" --> A["Express API<br/>/api/*"]
    A --> M{{"Auth middleware"}}
    M --> R["Routes<br/>auth · customers · leads · dashboard"]
    R --> D[("SQLite<br/>users · customers · leads")]
    A -. serves .-> F
```

### Lead lifecycle
```mermaid
stateDiagram-v2
    [*] --> New
    New --> Contacted
    Contacted --> Qualified
    Qualified --> Proposal
    Proposal --> Won
    Proposal --> Lost
    Contacted --> Lost
    Qualified --> Lost
    Won --> [*]
    Lost --> [*]
```

### Sign-in flow
```mermaid
sequenceDiagram
    participant B as Browser
    participant S as Express API
    participant DB as Database
    B->>S: POST /api/auth/login (email, password)
    S->>DB: find user by email
    DB-->>S: user + password hash
    S->>S: bcrypt compare
    alt password correct
        S-->>B: 200 + JWT token
        B->>S: GET /api/dashboard (Bearer token)
        S-->>B: 200 JSON data
    else wrong password
        S-->>B: 401 error message
    end
```

## 🛠 Technology Stack
| Layer | Technology |
|---|---|
| **Frontend** | HTML5, CSS3, vanilla JavaScript (no build step, no framework needed) |
| **Backend** | Node.js, Express.js |
| **Database** | SQLite via `better-sqlite3` (schema is plain SQL and portable to MySQL / PostgreSQL) |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`) and `bcryptjs` |
| **API Testing** | Postman |
| **Version Control** | Git and GitHub |
| **Code Editor** | Visual Studio Code |

## 🧩 Core Modules
- **User Authentication** – `backend/routes/auth.js`, `backend/middleware/auth.js`
- **Dashboard and Analytics** – `backend/routes/dashboard.js`
- **Customer Management** – `backend/routes/customers.js`
- **Lead Management** – `backend/routes/leads.js`
- **Search and Filtering** – shared query handling in `backend/routes/crud.js`
- **Database Operations** – `backend/config/db.js`, `database/schema.sql`
- **API Integration** – the frontend talks to the backend through `fetch` in `frontend/js/app.js`

## 📁 Project Structure
```
mini-crm/
│
├── backend/
│   ├── config/
│   │   └── db.js            # Database connection, schema loading, demo data
│   ├── middleware/
│   │   └── auth.js          # JWT creation and verification
│   ├── routes/
│   │   ├── auth.js          # Register / login
│   │   ├── crud.js          # Reusable user-scoped CRUD router
│   │   ├── customers.js     # Customers + CSV export
│   │   ├── leads.js         # Leads + status validation
│   │   └── dashboard.js     # Statistics
│   └── server.js            # Express app (also serves the frontend)
│
├── database/
│   └── schema.sql           # Tables, constraints, indexes
│
├── frontend/
│   ├── index.html           # Landing page (served at /)
│   ├── app.html             # The CRM application (served at /app.html)
│   ├── styles/
│   │   ├── landing.css
│   │   └── main.css
│   ├── js/
│   │   ├── landing.js       # Animated preview, scroll effects
│   │   └── app.js           # Routing, views, API calls
│   └── assets/banner.svg
│
├── screenshots/             # Real screenshots used in this README
├── test/
│   └── api.test.js          # 22 automated API tests
├── .github/workflows/ci.yml # Runs tests on every push
├── CHANGELOG.md
├── package.json
├── .env.example
├── .gitignore
└── README.md
```
> The backend serves the frontend, so there is **one server and one command** to run everything.

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org) **18 or newer** (check with `node -v`)
- Git (optional)

### Install and run
```bash
# 1. Open the project folder
cd mini-crm

# 2. Install dependencies
npm install

# 3. Start the app
npm start
```
Open **http://localhost:3000** for the landing page. The app itself lives at **http://localhost:3000/app.html** (or click *Try the demo*).

### Demo account
A demo user with sample customers and leads is created automatically on first run:

| Email | Password |
|---|---|
| `demo@minicrm.com` | `demo1234` |

You can also click **Create an account** to register your own.

### Development mode (auto-restart on changes)
```bash
npm run dev
```

## ⚙ Configuration
Environment variables (all optional for local use):

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | Port the server listens on |
| `JWT_SECRET` | `dev-secret-change-me` | Secret used to sign login tokens. **Change it in production.** |

Examples:
```bash
# macOS / Linux
JWT_SECRET=my-long-random-secret PORT=4000 npm start

# Windows PowerShell
$env:JWT_SECRET="my-long-random-secret"; $env:PORT=4000; npm start
```
See `.env.example` for the list of variables.

## 🗄 Database Design
```mermaid
erDiagram
    USERS ||--o{ CUSTOMERS : owns
    USERS ||--o{ LEADS : owns
    USERS {
        int id PK
        string name
        string email UK
        string password_hash
    }
    CUSTOMERS {
        int id PK
        int user_id FK
        string name
        string email
        string phone
        string company
    }
    LEADS {
        int id PK
        int user_id FK
        string name
        string company
        string source
        real value
        string status
        int priority
        date follow_up
    }
```

Table details:
```
users (id, name, email UNIQUE, password_hash, created_at)
   │ 1
   ├──< customers (id, user_id, name, email, phone, company, address, notes, created_at)
   └──< leads     (id, user_id, name, email, phone, company, source, notes, value,
                   status CHECK IN ('New','Contacted','Qualified','Proposal','Won','Lost'),
                   created_at)
```
Priority is `0` (normal) to `3` (urgent). Older databases are upgraded automatically on start.
- Foreign keys with `ON DELETE CASCADE`
- Indexes on `user_id` and `(user_id, status)` for fast lookups
- The database file is created automatically at `database/crm.db` (ignored by Git)

The full SQL is in [`database/schema.sql`](database/schema.sql).

## 🔌 REST API Reference
Base URL: `http://localhost:3000/api`

All endpoints except `/auth/*` require the header:
```
Authorization: Bearer <token>
```

### Authentication
| Method | Endpoint | Body | Description |
|---|---|---|---|
| POST | `/auth/register` | `{ name, email, password }` | Create an account and receive a token |
| POST | `/auth/login` | `{ email, password }` | Sign in and receive a token |
| GET | `/auth/me` | – | Current user |

### Customers
| Method | Endpoint | Description |
|---|---|---|
| GET | `/customers?q=term` | List customers, optionally searched by name, email, phone or company |
| POST | `/customers` | Create a customer (`name` required) |
| GET | `/customers/:id` | Get one customer |
| PUT | `/customers/:id` | Update a customer |
| DELETE | `/customers/:id` | Delete a customer |
| GET | `/customers/export` | Download all customers as CSV |

### Leads
| Method | Endpoint | Description |
|---|---|---|
| GET | `/leads?q=term&status=Won` | List leads with optional search and status filter |
| POST | `/leads` | Create a lead (`name` required; `status` valid; optional `priority` 0-3 and `follow_up` as `YYYY-MM-DD`) |
| GET | `/leads/:id` | Get one lead |
| PUT | `/leads/:id` | Update a lead (also used to change its stage) |
| DELETE | `/leads/:id` | Delete a lead |

### Dashboard
| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard` | Totals, win rate, pipeline value, leads by stage, 6-month `trend`, `bySource`, recent records |

### Example
```bash
# Log in
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"demo@minicrm.com","password":"demo1234"}'

# Create a lead
curl -X POST http://localhost:3000/api/leads \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"Asha Rao","company":"Acme","value":5000,"status":"New"}'
```

Errors return JSON such as `{ "error": "Name is required." }` with a suitable status code (400, 401, 404, 409, 500).

## 🔐 Security
- Passwords are hashed with **bcrypt**; plain passwords are never stored.
- Sessions use **JWT** tokens that expire after 7 days.
- Every query is filtered by the signed-in user's id, so users cannot read or change each other's data.
- SQL uses **prepared statements** to prevent SQL injection.
- The frontend escapes all displayed data to prevent cross-site scripting (XSS).
- Secrets and the database file are excluded from Git by `.gitignore`.

## 🧪 Testing & Quality
The project ships with an automated API test suite built on Node's built-in test runner (no extra dependencies). Tests run against a throw-away database, so your real data is never touched.

```bash
npm test
```

**Latest result: 22 passed, 0 failed.**

| Area | ✅ Success cases | 🛡 Failure cases (app must refuse correctly) |
|---|---|---|
| **Authentication** | Register returns token · Login works (email is case-insensitive) | Invalid email → 400 · Short password → 400 · Duplicate email → 409 · Wrong password → 401 · No token → 401 · Tampered token → 401 |
| **Customers** | Create → read → update → delete cycle · Search by company · CSV export with quote escaping | Blank name → 400 |
| **Leads** | Create and filter by stage | Invalid stage → 400 · Non-numeric value → 400 · Priority outside 0-3 → 400 · Bad follow-up date → 400 |
| **Dashboard** | Totals, win rate, pipeline and trend calculated correctly · Follow-ups list only open leads, soonest first | – |
| **Security** | – | SQL injection in search is harmless · Another user cannot read, edit or delete your records (404) |
| **API** | – | Unknown endpoint → JSON 404 |

<details>
<summary>Raw test output</summary>

```text
✔ AUTH  ✔ register returns a token
✔ AUTH  ✘ register rejects invalid email (400)
✔ AUTH  ✘ register rejects short password (400)
✔ AUTH  ✘ register rejects duplicate email (409)
✔ AUTH  ✔ login works with correct password
✔ AUTH  ✘ login rejects wrong password (401)
✔ AUTH  ✘ protected route rejects missing token (401)
✔ AUTH  ✘ protected route rejects tampered token (401)
✔ CUSTOMERS ✔ full create → read → update → delete cycle
✔ CUSTOMERS ✘ rejects a blank name (400)
✔ CUSTOMERS ✔ search finds by company
✔ SECURITY ✘ SQL injection in search is harmless
✔ SECURITY ✘ users cannot see, edit or delete each other's data (404)
✔ CUSTOMERS ✔ CSV export has header and escapes quotes
✔ LEADS ✔ create defaults and filter by status
✔ LEADS ✘ rejects an invalid stage (400)
✔ LEADS ✘ rejects a non-numeric deal value (400)
✔ LEADS ✘ rejects a priority outside 0-3 (400)
✔ LEADS ✘ rejects a malformed follow-up date (400)
✔ DASHBOARD ✔ follow-ups list only open leads with a date, soonest first
✔ DASHBOARD ✔ totals, win rate and trend are calculated correctly
✔ API   ✘ unknown endpoint returns JSON 404
ℹ tests 22 · pass 22 · fail 0
```
✔ in front of a line means the test passed. A ✘ in the name marks a *failure-path* test, which passes only when the app correctly rejects the bad request.
</details>

### Continuous integration
Every push and pull request runs the same tests on **Node 20 and 22** through GitHub Actions (`.github/workflows/ci.yml`). The CI badge at the top of this page shows the current state.

### Manual testing with Postman
1. Send `POST /api/auth/login` and copy the `token` from the response.
2. In your Postman collection, open **Authorization**, choose **Bearer Token** and paste the token.
3. Try the customer and lead endpoints listed above.

## 🌐 Deployment
The app is a single Node.js service, so it runs on hosts such as Render, Railway or a VPS.

1. Push the project to GitHub.
2. Create a new web service and connect the repository.
3. Build command: `npm install`. Start command: `npm start`.
4. Set the `JWT_SECRET` environment variable to a long random value.
5. Attach **persistent storage** for the `database/` folder, or switch to a hosted PostgreSQL / MySQL database, because SQLite stores data in a local file.

## 🩺 Troubleshooting
| Problem | Fix |
|---|---|
| `npm install` fails on `better-sqlite3` | Use Node.js 18 or newer. On Linux, install build tools (`sudo apt install build-essential python3`). |
| Port already in use | Run with another port, e.g. `PORT=4000 npm start`. |
| Logged out unexpectedly | Your token expired or `JWT_SECRET` changed. Sign in again. |
| README banner or CI badge not showing | Images in the README use relative paths, so they only appear when `README.md` sits inside the project folder **and** the files are pushed to GitHub. The CI badge says "no status" until the first workflow run finishes (open the **Actions** tab). Badges also need an internet connection, and they will not load for a private repository when you are signed out. |
| Want fresh demo data | Stop the server, delete `database/crm.db`, and start again. |

## 🎓 Learning Objectives
- Understand client-server architecture.
- Implement CRUD operations.
- Design and manage relational databases.
- Develop interactive web interfaces.
- Understand REST API communication.
- Practice debugging and error handling.
- Apply Git and GitHub collaboration workflows.

## 🔮 Future Enhancements
- [ ] Role-Based Access Control (RBAC)
- [ ] Email and WhatsApp integration
- [ ] Automated customer follow-up reminders
- [ ] Sales performance analytics
- [ ] AI-powered lead classification
- [ ] Customer interaction history
- [x] Data export functionality (customers CSV)
- [x] Dashboard graphs
- [x] Automated tests and CI
- [ ] Custom pipeline stages and fields
- [ ] Shared workspaces for teams
- [ ] Lead export, dark mode, import from CSV

## 🔀 Git & GitHub Workflow
```bash
git init
git add .
git commit -m "Initial commit: Mini CRM"
git branch -M main
git remote add origin https://github.com/Shashuworries/Mini-CRM-Customer-Management-System.git
git push -u origin main
```
Suggested workflow for new work: create a branch (`git checkout -b feature/reminders`), commit small changes, push, and open a Pull Request.

## 🚧 Project Status
**v1.2.0 – Working MVP.** Authentication, customers, leads, dashboard graphs, search, CSV export, automated tests and CI are complete. See the [Changelog](CHANGELOG.md) for history. Items under *Future Enhancements* are planned.

## 👤 Author
Developed as a practical full-stack web development project to strengthen software engineering, database management, and application development skills.

**GitHub:** [@Shashuworries](https://github.com/Shashuworries)
