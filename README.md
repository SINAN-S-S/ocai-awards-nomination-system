# OCAI Awards 2026 – Nomination & Management System

## 1. Project Description

A full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** application built for managing the **OCAI Awards 2026** nomination lifecycle. The platform provides a customer-facing awards & nomination portal alongside a role-protected administrator console for reviewing submissions, managing award categories, and auditing registered accounts.

---

## 2. Main Features

### Customer Portal
- **Authentication & Security:** Registration, login, logout, JWT session management, bcrypt password hashing, and protected customer routes.
- **Customer Dashboard:** Real-time nomination counts (Total, Pending, Accepted, Rejected), category quota tracking, quick access to active awards, and recent submissions.
- **Award Categories:** Database-driven awards listing with server-side search, active/inactive filtering, pagination, and full eligibility detail pages.
- **Dynamic Nomination Form:**
  - Supports **Nominate Yourself** and **Nominate Someone Else**.
  - Dynamically displays mandatory **Parent / Legal Guardian** fields when the nominee age group is **8–17 years** and hides them for **18 years and above**.
  - Enforces server-side business rules (max 2 distinct award categories per user, duplicate category prevention, active-only awards, and atomic `OCAI-2026-XXXXX` ID generation).
- **My Nominations & Profile:** Paginated, searchable, and filterable view of the logged-in user's nominations, including jury review status and admin remarks.

### Admin Console
- **Role-Based Access Control:** Separate `/admin/login` portal and backend `protect` + `adminOnly` middleware blocking customer accounts (`403 Forbidden`).
- **Admin Dashboard:** Real-time MongoDB aggregations for total registered customers, total/pending/accepted/rejected nominations, active/total awards, and recent activity.
- **Nomination Management:** Server-side search (Nomination ID, nominee name, email), award/status/date-range filters, pagination, detailed nominee/guardian view, and **Accept / Reject** workflow with admin remarks and confirmation dialogs.
- **Award Management:** Create, edit, search, filter, activate, and deactivate award categories without breaking historical nomination references.
- **User Management:** Paginated, searchable list of registered customers with associated nomination counts and per-user nomination history (passwords never exposed).

---

## 3. Technology Stack

- **Frontend:** React 18, JavaScript (ES6+), React Router DOM v6, Axios, Context API, Vite, Custom Responsive CSS.
- **Backend:** Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator`, `helmet`, `cors`, `express-rate-limit`.
- **Database:** MongoDB.
- **Testing & Docs:** Jest, Supertest, `mongodb-memory-server`, Postman Collection (v2.1).

---

## 4. Application Architecture

The application follows a modular client–server architecture:

- **Backend (`backend/`):** Layered REST API separating configuration (`config/`), Mongoose schemas (`models/`), validation rules (`validators/`), reusable business logic & MongoDB aggregations (`services/`), HTTP handlers (`controllers/`), route definitions (`routes/`), security/error middleware (`middleware/`), and database seeding (`seeders/`).
- **Frontend (`frontend/`):** Single-page React application with centralized Axios client (`services/api.js`), domain service modules (`services/`), global auth & toast contexts (`context/`), route guards (`routes/`), customer/admin layouts (`layouts/`), reusable UI components (`components/`), and dedicated screens (`pages/customer/`, `pages/admin/`).

---

## 5. Folder Structure

```text
ocai-awards-nomination-system/
├── backend/
│   ├── api/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seeders/
│   ├── services/
│   ├── tests/
│   ├── utils/
│   ├── validators/
│   ├── app.js
│   ├── package.json
│   ├── server.js
│   └── vercel.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   └── customer/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── styles/
│   │   └── utils/
│   ├── App.jsx
│   ├── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.js
├── docs/
│   ├── API_DOCUMENTATION.pdf
│   ├── DATABASE_SCHEMA.pdf
│   ├── INSTALLATION_AND_SETUP_GUIDE.pdf
│   ├── PROJECT_OVERVIEW_AND_USER_GUIDE.pdf
│   ├── SAMPLE_DATABASE_DATA.pdf
│   ├── postman/
│   │   ├── OCAI-Awards-API.postman_collection.json
│   │   └── OCAI-Awards-Environment.postman_environment.json
│   └── sample-data/
│       ├── awards.sample.json
│       ├── importSampleData.js
│       ├── nominations.sample.json
│       └── users.sample.json
├── .gitignore
└── README.md
```

---

## Documentation

Complete assessment documentation PDFs are stored in [`docs/`](./docs):

| # | Document | Focus |
|---|----------|-------|
| 1 | [Project Overview & User Guide](./docs/PROJECT_OVERVIEW_AND_USER_GUIDE.pdf) | Purpose, MERN architecture, customer & admin guides, workflows, validation, responsive design, and security |
| 2 | [Complete API Documentation](./docs/API_DOCUMENTATION.pdf) | All 21 verified REST endpoints across 9 groups, JWT auth flow, request/response specs, error codes, and Postman sequence |
| 3 | [Database Schema & Design](./docs/DATABASE_SCHEMA.pdf) | Mongoose models (`users`, `awards`, `nominations`, `counters`, nested `guardianDetails`), indexes, bcrypt, and ER diagram |
| 4 | [Sample Database Data & Import Guide](./docs/SAMPLE_DATABASE_DATA.pdf) | Fictional sample dataset walkthrough, relationships, business rules, local MongoDB import, and Compass verification |
| 5 | [Installation & Setup Guide](./docs/INSTALLATION_AND_SETUP_GUIDE.pdf) | Prerequisites, verified package versions, environment setup, local run, tests, build, troubleshooting, and Vercel overview |

### Supplementary Testing Resources
- Postman Collection (v2.1): [docs/postman/OCAI-Awards-API.postman_collection.json](./docs/postman/OCAI-Awards-API.postman_collection.json)
- Postman Environment: [docs/postman/OCAI-Awards-Environment.postman_environment.json](./docs/postman/OCAI-Awards-Environment.postman_environment.json)

---

## 6. Database Models

- **User (`users`):** `name`, `email` (unique indexed), `mobile`, `password` (bcrypt hashed, `select: false`), `role` (`customer` | `admin`, default `customer`), `createdAt`, `updatedAt`.
- **Award (`awards`):** `title` (unique), `description`, `eligibilityCriteria`, `isActive` (indexed), `createdAt`, `updatedAt`.
- **Nomination (`nominations`):** `nominationId` (unique indexed, `OCAI-2026-XXXXX`), `userId` (ref `User`), `nominationType` (`self` | `someone_else`), `nomineeName`, `awardId` (ref `Award`), `ageGroup` (`8-17` | `18+`), `mobile`, `email`, `socialMediaUrl`, `biography`, `guardianDetails` (`name`, `relationship`, `mobile`, `email`), `status` (`Pending` | `Accepted` | `Rejected`), `adminRemarks`, `reviewedAt`, `reviewedBy`, `submittedAt`, `createdAt`, `updatedAt`. Unique compound index `{ userId: 1, awardId: 1 }`.
- **Counter (`counters`):** Atomic sequence counter (`_id: "nomination_2026"`, `seq`) ensuring race-safe `OCAI-2026-XXXXX` ID generation.

For full field types, validation rules, indexes, and an ER diagram, see [docs/DATABASE_SCHEMA.pdf](./docs/DATABASE_SCHEMA.pdf).

---

## 7. Installation Instructions

### Prerequisites
- Node.js v18+ and npm
- MongoDB Server (local or MongoDB Atlas)

### Clone & Install

```bash
git clone <your-repository-url>
cd ocai-awards-nomination-system
```

---

## 8. Environment Configuration

### Backend (`backend/.env`)
Create `backend/.env` with safe local or Atlas placeholders:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/ocai_awards_2026
JWT_SECRET=replace_with_a_secure_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
ADMIN_NAME=OCAI Chief Administrator
ADMIN_EMAIL=admin@ocai-awards.example
ADMIN_MOBILE=9000000001
ADMIN_PASSWORD=YourSecureAdminPassword2026!
```
*(Note: Both `MONGO_URI` and `MONGODB_URI` are supported by the backend configuration and seeder.)*

### Frontend (`frontend/.env`)
Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 9. Backend Setup

```bash
cd backend
npm install
npm run dev
```

The API server runs at `http://localhost:5000` (health endpoint: `GET /api/health`).

---

## 10. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

The React application runs at `http://localhost:5173`.

To build for production:

```bash
cd frontend
npm run build
```

---

## 11. Database Seeding & Sample Data

Run the idempotent seeder to create the initial administrator account, 5 fictional customer accounts, 6 award categories (5 active, 1 archived/inactive), and 6 sample nominations across Pending, Accepted, and Rejected statuses:

```bash
cd backend
npm run seed
```

Standalone JSON sample datasets are also provided in `docs/sample-data/` (`users.sample.json`, `awards.sample.json`, `nominations.sample.json`). To import them into an isolated local development database (never run against production Atlas):

```bash
node docs/sample-data/importSampleData.js
```

---

## 12. Admin Login Instructions

1. Ensure `ADMIN_EMAIL` and `ADMIN_PASSWORD` are set in `backend/.env` and run `npm run seed` inside `backend/`.
2. Open `http://localhost:5173/admin/login`.
3. Sign in using the administrator email and password configured in your `backend/.env`.
4. Sample seeded customer accounts (e.g., `aarav.mehta@example.com` / `Password123`) can be used to test the customer portal at `http://localhost:5173/login`.

---

## 13. API Documentation & Postman

- Complete REST API Reference (PDF): [docs/API_DOCUMENTATION.pdf](./docs/API_DOCUMENTATION.pdf)
- Postman Collection (v2.1): [docs/postman/OCAI-Awards-API.postman_collection.json](./docs/postman/OCAI-Awards-API.postman_collection.json)
- Postman Environment: [docs/postman/OCAI-Awards-Environment.postman_environment.json](./docs/postman/OCAI-Awards-Environment.postman_environment.json)

### Importing into Postman
1. Open Postman → **Import** → select both `OCAI-Awards-API.postman_collection.json` and `OCAI-Awards-Environment.postman_environment.json`.
2. Select the **OCAI Awards 2026 - Local / Dev Environment** from the environment dropdown (top-right) and update `baseUrl` (`http://localhost:5000/api` locally or your deployed backend URL).
3. Enter your configured `adminEmail` and `adminPassword` in the environment variables before running Admin login requests.
4. Run **Register Customer** or **Login Customer** / **Login Admin** — test scripts automatically save `customerToken`, `adminToken`, `userId`, `awardId`, and `nominationId` into your active Postman environment.

---

## 14. Testing Instructions

Backend automated tests use Jest, Supertest, and `mongodb-memory-server` (an isolated test database that never modifies development or production data):

```bash
cd backend
npm test
```

Current test suites:
- `tests/auth.test.js` – Registration, duplicate email check, login, invalid password, protected routes, customer-vs-admin RBAC.
- `tests/award.test.js` – Award pagination, keyword search, and active category filtering.
- `tests/nomination.test.js` – Nomination submission, unique `OCAI-2026-XXXXX` IDs, required fields, duplicate prevention, 2-category maximum cap, mandatory 8–17 guardian details, inactive award rejection, and customer data isolation.
- `tests/admin.test.js` – Admin dashboard aggregations, nomination filtering/pagination, accept/reject transitions with remarks, award creation/updates, and user management security.

---

## 15. Application Screenshots & Media

Application screenshots and walkthrough media are omitted from this repository; refer to [docs/PROJECT_OVERVIEW_AND_USER_GUIDE.pdf](./docs/PROJECT_OVERVIEW_AND_USER_GUIDE.pdf) for visual workflow and architecture diagrams.

---

## 16. Demo Video Checklist

- [ ] Customer registration with validation and duplicate email check
- [ ] Customer login and Customer Dashboard statistics
- [ ] Dynamic Award Listing, search, active filtering, and Award Details page
- [ ] Self nomination (18+) submission generating `OCAI-2026-XXXXX`
- [ ] Someone else nomination (8–17) showing dynamic Parent/Guardian fields
- [ ] Duplicate nomination prevention (same award category error)
- [ ] Maximum two distinct award categories restriction (3rd category blocked)
- [ ] My Nominations page with search, status filter, pagination, and detail modal
- [ ] Admin login at `/admin/login` (and customer 403 restriction demo)
- [ ] Admin Dashboard real-time statistics
- [ ] Nomination Management search, filters, pagination, Accept/Reject + Admin Remarks
- [ ] Award Management create, edit, activate/deactivate
- [ ] User Management list, pagination, and per-user associated nominations

---

## 17. GitHub Repository Information

- Repository: `ocai-awards-nomination-system`
- Branch: `main`
- Note: `.env` files and secrets are excluded via `.gitignore`.

