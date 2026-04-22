# Skill-Link — Verified Student Gig Marketplace

> **Final Year Project (FYP)** — A full-stack MERN web application that connects
> verified university students with clients who need affordable, trusted freelance
> services. Built to satisfy every requirement of the SRS (`docs/SRS.md`), including
> mandatory `.edu.pk` student verification, escrow-backed payments, real-time chat,
> digital PDF receipts, reviews, disputes, and a full admin panel.

<p align="center">
  <img src="https://img.shields.io/badge/Stack-MERN-4f46e5?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Node-18%2B-339933?style=for-the-badge&logo=node.js&logoColor=white" />
  <img src="https://img.shields.io/badge/React-18-61dafb?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/MongoDB-7-47A248?style=for-the-badge&logo=mongodb&logoColor=white" />
  <img src="https://img.shields.io/badge/Tests-22%20passing-10b981?style=for-the-badge" />
  <img src="https://img.shields.io/badge/E2E-86%20checks-10b981?style=for-the-badge" />
</p>

---

## Table of contents

1. [Project overview](#1-project-overview)
2. [Core features](#2-core-features)
3. [Technology stack](#3-technology-stack)
4. [Architecture](#4-architecture)
5. [Folder structure](#5-folder-structure)
6. [Quick start](#6-quick-start)
7. [Seeded demo accounts](#7-seeded-demo-accounts)
8. [Golden-path demo script](#8-golden-path-demo-script)
9. [Testing](#9-testing)
10. [API reference](#10-api-reference)
11. [Database schema](#11-database-schema)
12. [Student verification rule (mandatory)](#12-student-verification-rule-mandatory)
13. [Environment variables](#13-environment-variables)
14. [Deployment](#14-deployment)
15. [Troubleshooting](#15-troubleshooting)
16. [FYP evaluation checklist](#16-fyp-evaluation-checklist)
17. [License & credits](#17-license--credits)

---

## 1. Project overview

**Skill-Link** is a student-focused freelance marketplace that lets verified
university students earn by selling services ("gigs") to clients. The platform
emphasises:

- **Student verification** — only `*.edu.pk` email addresses may register as
  freelancers. A manual ID-card upload workflow adds a second layer of trust.
- **Escrow payments** — every client payment is captured into escrow when an
  order is placed and only released when the client explicitly approves
  delivery. Disputes are escalated to an admin who can refund or release.
- **Transparent communication** — a built-in real-time chat (Socket.io) is
  automatically enabled between client and freelancer as soon as an order is
  placed. Message history is retained for dispute resolution.
- **Professional gig environment** — profiles, portfolios, ratings, reviews,
  PDF receipts, skill badges, notifications, dark mode, responsive UI.

The project fulfills every clause of the SRS and includes 22 automated Jest +
Supertest tests plus an 86-check end-to-end verification script
(`scripts/e2e-test.sh`) that covers every user flow.

## 2. Core features

| Area | Feature |
|------|---------|
| **Auth** | Email + password registration, JWT login, email verification, password reset, RBAC, rate limiting, disposable-email blocking |
| **Student verification** | `.edu.pk` email enforcement with exact SRS error message, optional university whitelist, student ID upload, admin review workflow |
| **Gigs** | CRUD, keyword search, filter by skill / category / price / rating, multi-sort (recent / rating / popular / price asc/desc), image covers |
| **Orders** | Place, fund escrow, deliver, approve, dispute, cancel — with role-locked state transitions |
| **Payments** | Stripe integration (test mode), escrow semantics via `capture_method: manual`, status tracking (pending / in_escrow / released / refunded), PDFKit-generated receipts |
| **Chat** | Real-time Socket.io messaging gated by order participation, typing indicators, message history, full authorization |
| **Reviews** | 1-5 star ratings with comments, only after order completion, aggregates auto-update on gig and freelancer |
| **Notifications** | In-app notifications for order events (created / escrow funded / delivered / released), polled every 30 s |
| **Admin panel** | Platform analytics, user management (activate / deactivate / ban), verification approval, dispute resolution (release vs refund) |
| **UI/UX** | Tailwind design system, Inter + Plus Jakarta Sans typography, dark mode, skeleton loaders, empty states, order stepper, mobile-responsive, accessible focus rings |

## 3. Technology stack

- **Frontend:** React 18, Vite 5, React Router 6, Tailwind CSS 3, Axios, Socket.io-client, react-hot-toast
- **Backend:** Node.js 18+, Express 4, Mongoose 8, JWT (`jsonwebtoken`), bcryptjs, Socket.io 4, Stripe SDK, Nodemailer, Multer, Helmet, CORS, express-rate-limit, PDFKit
- **Database:** MongoDB 7 (local Docker or MongoDB Atlas)
- **Testing:** Jest + Supertest + `mongodb-memory-server` (in-memory Mongo for fast, hermetic tests)
- **Deployment:** Docker Compose (Mongo + API + Nginx-served frontend) — or deploy API to any Node host and frontend to Vercel / Netlify

## 4. Architecture

```
┌──────────────────────────┐      HTTPS / WSS      ┌──────────────────────────┐
│  React + Vite SPA        │◄────────────────────►│  Express + Socket.io     │
│  (Tailwind, Axios)       │                       │  REST API + realtime     │
└──────────────────────────┘                       └────────────┬─────────────┘
                                                                │ Mongoose
                                                                ▼
                                                   ┌──────────────────────────┐
                                                   │  MongoDB                 │
                                                   │  Users · Gigs · Orders   │
                                                   │  Payments · Reviews      │
                                                   │  Messages · Disputes     │
                                                   │  Verifications · Notifs  │
                                                   └──────────────────────────┘

                ┌──────────────┐      ┌──────────────┐
                │  Stripe API  │      │  SMTP (SES / │
                │  (escrow)    │      │   SendGrid)  │
                └──────────────┘      └──────────────┘
```

- The API is purely stateless behind JWT, so it scales horizontally.
- Socket.io authenticates the WebSocket handshake with the same JWT used for
  REST. Conversations are created per order; only the two order participants
  may join the corresponding Socket.io room.
- Stripe `PaymentIntent` with `capture_method: manual` is used to model escrow:
  payment is authorised at order-time and captured at approval-time.
- When Stripe keys are not configured (local / tests), a drop-in stub is used
  so the full flow still runs end-to-end.

## 5. Folder structure

```
skill-link/
├── backend/
│   ├── src/
│   │   ├── app.js                  # Express app factory
│   │   ├── server.js               # Starts HTTP + Socket.io
│   │   ├── config/                 # db, env, mailer, stripe
│   │   ├── models/                 # 9 Mongoose schemas
│   │   ├── controllers/            # route handlers
│   │   ├── routes/                 # Express routers
│   │   ├── middleware/             # auth, RBAC, error
│   │   ├── services/               # escrow, receipts, notifications
│   │   ├── sockets/                # Socket.io chat handlers
│   │   ├── utils/                  # jwt, email-domain, uploads, seed
│   │   └── tests/                  # Jest + Supertest (22 tests)
│   ├── uploads/                    # ID-card uploads (runtime)
│   ├── API.md                      # full endpoint reference
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx                 # React Router config
│   │   ├── api/                    # Axios client
│   │   ├── context/                # Auth + Theme providers
│   │   ├── components/             # Layout, GigCard, Avatar, Stars, …
│   │   └── pages/                  # 16 pages (landing, auth, dash, …)
│   ├── index.html
│   ├── tailwind.config.js
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── SRS.md                      # full SRS from FYP brief
│   ├── USAGE.md                    # demo script
│   └── SCREENSHOTS/                # add screenshots here for submission
├── scripts/
│   └── e2e-test.sh                 # 86-check end-to-end flow verifier
├── docker-compose.yml              # mongo + api + nginx web
├── .gitignore
└── README.md                       # this file
```

## 6. Quick start

### Prerequisites
- **Node.js 18+** and **npm**
- **Docker Desktop** (for local MongoDB — or install Mongo natively)

### Step-by-step

```bash
# 1. Clone
git clone https://github.com/<YOUR-GITHUB-USERNAME>/skill-link.git
cd skill-link

# 2. Start MongoDB (Docker, easiest)
docker run -d --name skilllink-mongo -p 27017:27017 mongo:7

# 3. Backend
cd backend
cp .env.example .env
npm install
npm run seed             # creates admin + demo accounts + demo gig
npm run dev              # listens on http://localhost:5000
#   (or `npm start` for production mode)

# 4. Frontend (in a second terminal)
cd frontend
cp .env.example .env
npm install
npm run dev              # opens http://127.0.0.1:5173
```

Open **http://127.0.0.1:5173** and sign in with a seeded account.

> **No SMTP configured?** Accounts auto-activate in dev, so you can sign in
> immediately after registering. With a real SMTP set in `.env`, verification
> emails are sent and required.

## 7. Seeded demo accounts

Run `npm run seed` in `backend/` to create these:

| Role    | Email                     | Password       |
|---------|---------------------------|----------------|
| Admin   | `admin@skill-link.local`  | `Admin@12345`  |
| Student | `asad@nust.edu.pk`        | `Student@12345`|
| Client  | `client@example.com`      | `Client@12345` |

A demo gig ("I will build you a full-stack MERN web app") is attached to the
student.

## 8. Golden-path demo script

Open two browser windows (e.g., normal + incognito):

1. **Window A — client** (`client@example.com`): browse `/gigs` → open the
   MERN gig → fill requirements → **Continue to escrow** → **Fund escrow
   payment**.
2. **Window B — student** (`asad@nust.edu.pk`): go to `/orders` → open the
   new order → **Submit delivery**.
3. **Window A — client**: refresh the order → **Approve & release payment**
   → **Download receipt (PDF)** → leave a **5-star review**.
4. **Admin** (`admin@skill-link.local`): go to `/admin` → see analytics
   reflecting the completed order, released total, and review.

To also demo the dispute path:
- Window A places another order and funds escrow.
- Window A clicks **Open dispute** on the delivered screen.
- Admin goes to `Admin → Disputes` → **Refund client** or **Release to
  student**.

## 9. Testing

### Unit + integration tests (Jest + Supertest, in-memory Mongo)

```bash
cd backend
npm test
```

Covers:
- `.edu.pk` rule (exact SRS error message)
- Disposable email blocking
- Password-length validation
- Duplicate registration rejection
- Email-verification gate on login
- Login / JWT issue / `/auth/me`
- Gig CRUD + filters
- **Full escrow flow**: order → fund → deliver → approve → release → receipt
- Review flow with aggregate updates
- Chat authorization (third parties get 403)

**22/22 tests passing** — runtime ~9 s.

### End-to-end flow script (86 live checks)

With the backend + frontend + Mongo running, execute:

```bash
bash scripts/e2e-test.sh
```

This hits the live API and verifies every role, every state transition, every
filter, every admin action, rate-limiting, SPA routing for 14 URLs, PDF receipt
magic bytes, and more. **All 86 checks pass**.

## 10. API reference

Full endpoint table with methods, auth, roles, and parameters is in
[`backend/API.md`](backend/API.md). Routes are grouped under:

- `/api/auth` — register, login, verify, password reset, `/me`
- `/api/users` — search freelancers, profile CRUD, verification upload
- `/api/gigs` — list / get / create / update / delete
- `/api/orders` — create, confirm payment, deliver, approve, dispute
- `/api/payments` — list mine, download PDF receipt
- `/api/reviews` — create (client after completion), list by student/gig
- `/api/messages` — conversations, messages, by-order lookup
- `/api/notifications` — list mine, mark all read
- `/api/admin` — analytics, user mgmt, verifications, disputes

Socket.io events: `conv:join`, `conv:leave`, `message:send`, `message:new`,
`typing`.

## 11. Database schema

Nine Mongoose collections (see `backend/src/models/`):

| Collection | Purpose |
|------------|---------|
| `users` | Students, clients, admins. Roles, verification status, rating aggregates, earnings |
| `gigs` | Freelancer offerings. Title, description, price, deliveryDays, skills, status, rating aggregates, orders count |
| `orders` | Client engagements. Status machine (pending → in_progress → delivered → completed), deadline, delivery note |
| `payments` | 1:1 with order. Stripe `PaymentIntent`, status (pending → in_escrow → released/refunded), receipt number |
| `reviews` | 1:1 with completed order. 1-5 stars + comment, drives rating aggregates |
| `conversations` | 1:1 with order. Participants, last message preview |
| `messages` | Chat payloads. Sender, text, attachment, readBy |
| `verificationRequests` | Student ID-card submissions pending admin review |
| `notifications` | In-app feed events |
| `disputes` | Opened by either party; resolved release-or-refund by admin |

All schemas ship with sensible indexes (role, email, text index on gigs,
participants on conversations, etc.).

## 12. Student verification rule (mandatory)

Implemented in `backend/src/utils/emailDomain.js` and enforced in the
registration controller. Only emails ending with `.edu.pk` (optionally
restricted by a whitelist env var) can register with the **student** role.
Non-compliant requests return:

```
HTTP 400
{ "message": "Only verified university students (.edu.pk emails) can register as freelancers." }
```

Further guards:
- Clients may register with any valid, non-disposable email.
- Emails are normalised (lowercased) before persistence.
- Known disposable/temporary providers are rejected.
- Uniqueness is enforced; duplicate registration returns HTTP 409.
- Once verified, the email cannot be changed.
- Optional `UNIVERSITY_WHITELIST` env var restricts to specific institutions
  (e.g., `pu.edu.pk,uet.edu.pk,nust.edu.pk`).
- Admins can additionally require / review a scanned student ID card through
  the verification workflow in the admin panel.

## 13. Environment variables

See `backend/.env.example` and `frontend/.env.example`. Summary:

**Backend**
| Var | Purpose |
|-----|---------|
| `PORT` | HTTP port (default `5000`) |
| `NODE_ENV` | `development` / `production` / `test` |
| `CLIENT_URL` | Frontend origin for CORS + email links |
| `MONGO_URI` | Mongo connection string |
| `JWT_SECRET` | HMAC secret — **must be set in prod** |
| `JWT_EXPIRES_IN` | e.g. `7d` |
| `SMTP_*` | Host/port/user/pass/from. If `SMTP_HOST` is blank, mails are logged and accounts auto-activate (dev convenience). |
| `STRIPE_SECRET_KEY` | test or live. If blank, a stub is used for demos. |
| `STRIPE_WEBHOOK_SECRET` | for future webhook validation |
| `UNIVERSITY_WHITELIST` | comma-separated allowed domains, or blank to accept any `.edu.pk` |

**Frontend**
| Var | Purpose |
|-----|---------|
| `VITE_API_URL` | Full base URL of the API (e.g., `http://localhost:5000`) |

## 14. Deployment

### One-command local (Docker Compose)

```bash
docker-compose up --build
```

Brings up:
- Mongo on 27017
- Backend on 5000
- Frontend (Nginx) on http://localhost:8080

### Production (Cloud)

- **Backend:** Render / Railway / Fly / any Node host. Set `MONGO_URI` to
  MongoDB Atlas, configure real SMTP + Stripe.
- **Frontend:** Vercel or Netlify (static SPA build). Set `VITE_API_URL` to
  the deployed backend URL.
- **Uploads:** replace local disk with S3 / Cloudinary for horizontal scale
  (the `uploads/` directory is local-only).

## 15. Troubleshooting

| Symptom | Fix |
|--------|-----|
| `Too many requests` during signup | The auth rate limiter tripped. Restart the backend (`pkill -f src/server.js && npm start`). Prod limit is 100/15 min/IP. |
| `Registration failed` after entering a `.edu.pk` email | Email is already registered (409) or password < 8 chars. Check the toast message. |
| No verification email | SMTP isn't configured. Accounts auto-activate in dev. Configure `SMTP_*` in `.env` for real emails. |
| Login says "Invalid credentials" | Caps lock / wrong email. Seeded accounts use `Admin@12345` / `Student@12345` / `Client@12345`. |
| Chat doesn't load messages | Socket.io requires a valid JWT — make sure you're signed in. |
| `CORS blocked` errors in the browser | Your frontend origin isn't in the allow-list. The app allows `http://localhost:5173` and `http://127.0.0.1:5173` by default. |
| MongoDB connection refused | Start the Mongo container: `docker start skilllink-mongo` (or create it with `docker run`). |

## 16. FYP evaluation checklist

Use this as the defence / viva checklist — everything is implemented:

- [x] Student verification with `.edu.pk` email enforcement + exact SRS error message
- [x] Email verification, password reset, RBAC, JWT auth
- [x] Student module: profile, gig CRUD, orders, earnings, ratings, ID upload
- [x] Client module: search freelancers with filters, place orders, approve, chat, pay
- [x] Escrow payment workflow (pending → in_escrow → released / refunded)
- [x] Stripe integration (test-mode) with graceful fallback stub for demos
- [x] Real-time chat with Socket.io gated by order participation, typing indicators
- [x] 1-5 star reviews with written feedback, aggregate on profile + gig
- [x] Digital PDF receipts (PDFKit) downloadable after release or refund
- [x] Admin panel: verify accounts, activate/deactivate/ban, monitor transactions, resolve disputes, analytics
- [x] MongoDB collections as specified in SRS (Users, Gigs, Orders, Payments, Reviews, Messages, Verification Requests) + extras (Conversations, Notifications, Disputes)
- [x] Search & filtering (price, rating, skills) + sorting
- [x] Frontend pages: Landing, Login/Register, Student/Client/Admin dashboards, Gig listing, Profile, Order, Chat
- [x] Responsive, mobile-compatible, clean UI with dark mode
- [x] RESTful API, error handling middleware
- [x] Cloud-ready (Docker Compose, MongoDB Atlas support, .env config)
- [x] Unit, integration, and end-to-end testing (22 + 86 checks)
- [x] Security: Helmet, CORS allow-list, rate limiting, bcrypt, JWT, role protection, disposable-email blocking
- [x] Notifications (in-app), freelancer rating system, dark mode

## 17. License & credits

Submitted as a Final Year Project — free to use for academic demonstration,
learning, and evaluation. Please credit the author if you reuse substantial
portions.

Built with ❤️ using the MERN stack.
