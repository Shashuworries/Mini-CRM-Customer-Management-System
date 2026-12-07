<div align="center">

# 📇 Mini CRM – Customer Management System

**A web-based Customer Relationship Management (CRM) application that simplifies customer data management, lead tracking, and sales activities through a centralized, user-friendly dashboard.**

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-orange)
![Status](https://img.shields.io/badge/Status-Working%20MVP-12b5a6)

</div>

---

## 📖 Table of Contents
1. [Overview](#-overview)
2. [Key Features](#-key-features)
3. [Screenshots](#-screenshots)
4. [Technology Stack](#-technology-stack)
5. [Core Modules](#-core-modules)
6. [Project Structure](#-project-structure)
7. [Getting Started](#-getting-started)
8. [Configuration](#-configuration)
9. [Database Design](#-database-design)
10. [REST API Reference](#-rest-api-reference)
11. [Security](#-security)
12. [Testing with Postman](#-testing-with-postman)
13. [Deployment](#-deployment)
14. [Troubleshooting](#-troubleshooting)
15. [Learning Objectives](#-learning-objectives)
16. [Future Enhancements](#-future-enhancements)
17. [Git & GitHub Workflow](#-git--github-workflow)
18. [Project Status](#-project-status)
19. [Author](#-author)

---

## 🔎 Overview
The Mini CRM project gives small businesses and individuals an organised platform to **manage customer information, monitor potential leads, and maintain customer relationships**.

It demonstrates the fundamentals of full-stack web development: client-server architecture, relational database design, CRUD operations, REST API integration, authentication, and interface design.

## ✨ Key Features
| Feature | Description |
|---|---|
| **Dashboard** | Open pipeline value, won revenue, customer count, win rate, a leads-by-stage chart and the latest leads, with animated counters. |
| **Customer Management** | Add, view, update and delete customer records. Export all customers to CSV. |
| **Lead Management** | Track potential customers on a drag-and-drop board and move them between stages. |
| **Search & Filtering** | Find customers and leads instantly by name, email, phone or company. Leads can also be filtered by status through the API. |
| **Status Tracking** | Six stages: **New → Contacted → Qualified → Proposal → Won / Lost**. |
| **Database Integration** | All data is stored in a relational database with constraints and indexes. |
| **User Authentication** | Register and sign in securely. Passwords are hashed and sessions use JWT. Every user sees only their own data. |
| **Responsive Interface** | Sidebar on desktop, bottom navigation on mobile. Respects the "reduce motion" accessibility setting. |

## 🖼 Screenshots
> Add your screenshots to the `screenshots/` folder and they will show here.

| Login | Dashboard |
|---|---|
| ![Login](screenshots/login.png) | ![Dashboard](screenshots/dashboard.png) |

| Customers | Leads board |
|---|---|
| ![Customers](screenshots/customers.png) | ![Leads](screenshots/leads.png) |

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
│   ├── index.html
│   ├── styles/main.css
│   ├── js/app.js            # Routing, views, API calls
│   └── assets/
│
├── screenshots/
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
Open **http://localhost:3000**.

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
```
users (id, name, email UNIQUE, password_hash, created_at)
   │ 1
   ├──< customers (id, user_id, name, email, phone, company, address, notes, created_at)
   └──< leads     (id, user_id, name, email, phone, company, source, notes, value,
                   status CHECK IN ('New','Contacted','Qualified','Proposal','Won','Lost'),
                   created_at)
```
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
| POST | `/leads` | Create a lead (`name` required, `status` must be valid) |
| GET | `/leads/:id` | Get one lead |
| PUT | `/leads/:id` | Update a lead (also used to change its stage) |
| DELETE | `/leads/:id` | Delete a lead |

### Dashboard
| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard` | Totals, win rate, pipeline value, leads by stage, recent records |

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

## 🧪 Testing with Postman
1. Send `POST /api/auth/login` and copy the `token` from the response.
2. In Postman, open your collection's **Authorization** tab, choose **Bearer Token** and paste the token.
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
**Working MVP.** Authentication, customers, leads, dashboard, search and export are complete. Items under *Future Enhancements* are planned.

## 👤 Author
Developed as a practical full-stack web development project to strengthen software engineering, database management, and application development skills.

**GitHub:** [@Shashuworries](https://github.com/Shashuworries)
