# Architecture

## High-level diagram

```
┌──────────────────────────────┐         ┌──────────────────────────────┐
│  React SPA (Vite + Tailwind) │◄──────►│  Express + Socket.io API     │
│  Axios · React Router        │         │  JWT auth · RBAC middleware  │
│  AuthContext · ThemeContext  │         │  Rate limiter · Helmet · CORS│
└──────────────────────────────┘         └──────────────┬───────────────┘
             ▲                                          │
             │ HTTPS                            Mongoose│
             │                                          ▼
     Browser / Mobile web                ┌──────────────────────────────┐
                                         │  MongoDB                     │
                                         │  9 collections               │
                                         └──────────────────────────────┘
                                                       ▲
                              ┌─────────────┬──────────┴──────────┐
                              ▼             ▼                     ▼
                         ┌────────┐   ┌──────────┐         ┌────────────┐
                         │ Stripe │   │  SMTP    │         │ Disk / S3  │
                         │ escrow │   │  email   │         │ uploads    │
                         └────────┘   └──────────┘         └────────────┘
```

## Request lifecycle

1. **Browser → SPA**: Vite serves `index.html` + JS; React Router handles
   client-side routing.
2. **SPA → API**: Axios attaches `Authorization: Bearer <JWT>` on every request
   via an interceptor.
3. **API**: Helmet, CORS allow-list, rate limiter, and JSON parser run first.
   `authRequired` middleware verifies the JWT and loads the user. `requireRole`
   enforces RBAC.
4. **API → Mongo**: Mongoose models enforce schema + indexes.
5. **Socket.io**: Authenticates via handshake token, joins per-conversation
   rooms, rebroadcasts `message:new` / `typing` to participants only.
6. **Stripe**: A `PaymentIntent` is created with `capture_method: manual` —
   this is the escrow primitive. Approval triggers capture; dispute/refund
   triggers a refund.
7. **Receipts**: PDFKit streams a styled receipt as the HTTP response
   (`application/pdf`) — no server-side file is written.

## State machines

### Order
```
pending ──fund escrow──► in_progress ──deliver──► delivered ──approve──► completed
   │                          │                       │
   │                          └────dispute────────────┴──► disputed
   │
   └── cancelled (admin refund)
```

### Payment (1:1 with order)
```
pending ──confirm──► in_escrow ──release──► released
                         │
                         └────refund──► refunded
```

## Authorization matrix

| Endpoint                        | student | client | admin | party |
|---------------------------------|:-------:|:------:|:-----:|:-----:|
| POST `/api/gigs`                |   ✅    |   ❌   |   ✅  |       |
| POST `/api/orders`              |   ❌    |   ✅   |   ❌  |       |
| POST `/api/orders/:id/deliver`  |         |        |       | student-only |
| POST `/api/orders/:id/approve`  |         |        |       | client-only |
| POST `/api/reviews`             |         |   ✅   |   ❌  | client-of-order |
| `/api/messages/*`               |         |        |       | order participants |
| `/api/admin/*`                  |   ❌    |   ❌   |   ✅  |       |

## Security

- **Passwords**: bcrypt (cost 10)
- **Tokens**: JWT HS256, 7-day default expiry
- **Transport**: CORS allow-list restricts origins
- **Helmet**: sensible security headers
- **Rate limit**: 100 req/15 min/IP on `/api/auth/*` in production
- **Email guards**: disposable-domain blocklist, `.edu.pk` enforcement, case
  normalisation, format regex, unique index
- **Upload guards**: multer 5 MB limit, mime whitelist (image/* + pdf)
- **Role guards**: enforced via `requireRole(...)` middleware on every
  sensitive route
- **Object-level auth**: e.g., only order participants can read/modify their
  order and messages; third parties get 403
