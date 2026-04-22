# Skill-Link Usage Guide

## Local development

1. **Start MongoDB** (Docker is easiest):
   ```bash
   docker run -d --name skilllink-mongo -p 27017:27017 mongo:7
   ```
2. **Backend**:
   ```bash
   cd backend
   cp .env.example .env
   npm install
   npm run seed       # creates admin + demo student + demo gig
   npm run dev
   ```
3. **Frontend** (in a second terminal):
   ```bash
   cd frontend
   cp .env.example .env
   npm install
   npm run dev
   ```
4. Open http://localhost:5173.

## Seeded accounts
| Role     | Email                   | Password      |
|----------|-------------------------|---------------|
| Admin    | admin@skill-link.local  | Admin@12345   |
| Student  | asad@nust.edu.pk        | Student@12345 |
| Client   | client@example.com      | Client@12345  |

## Typical flow (for testing the golden path)
1. Sign in as **client** → browse `/gigs` → open a gig → place order with requirements.
2. Click **Confirm escrow payment** (simulates Stripe PaymentIntent capture).
3. Sign in as **student** (other browser) → open the order → **Mark as delivered**.
4. Back as **client** → **Approve & release payment** → download PDF receipt.
5. Leave a **review** (1-5 stars).

## Testing
```bash
cd backend && npm test
```
22 Jest + Supertest tests cover:
- `.edu.pk` enforcement (exact SRS message)
- Disposable email blocking
- Email verification + login gates
- Password reset
- Gig create/search/filter
- End-to-end escrow: create → fund → deliver → approve → release → receipt
- Review flow updating aggregates
- Chat authorization (strangers get 403)

## Production deployment
- `docker-compose up --build` starts Mongo + backend + frontend on `:8080`.
- For cloud: deploy backend to any Node host and frontend to Vercel/Netlify.
  Set `MONGO_URI` to MongoDB Atlas, `CLIENT_URL` to the deployed frontend URL,
  and real `STRIPE_SECRET_KEY` + `SMTP_*` values.

## Environment variables (backend)
See `backend/.env.example`. Key ones:
- `UNIVERSITY_WHITELIST` — comma-separated list of allowed domains (e.g.
  `pu.edu.pk,uet.edu.pk,nust.edu.pk`). Empty = any `.edu.pk` is accepted.
- `JWT_SECRET` — long random string. **Must be set in production.**
- `STRIPE_SECRET_KEY` — test or live key. In dev, a stub is used if missing.
