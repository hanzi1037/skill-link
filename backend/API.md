# Skill-Link API Reference

All routes are prefixed with `/api`. Auth routes that require a token expect
`Authorization: Bearer <jwt>`.

## Auth (`/api/auth`)
| Method | Path                  | Auth | Description |
|--------|-----------------------|------|-------------|
| POST   | `/register`           | —    | Register. Student role requires `.edu.pk` email. |
| POST   | `/login`              | —    | Returns `{ token, user }`. Requires verified email. |
| POST   | `/verify-email`       | —    | `{ email, token }` verifies the account. |
| POST   | `/resend-verification`| —    | Resends the verification email if unverified. |
| POST   | `/forgot-password`    | —    | `{ email }` sends a reset link. |
| POST   | `/reset-password`     | —    | `{ email, token, password }` sets a new password. |
| GET    | `/me`                 | ✅   | Returns the current user. |

## Users (`/api/users`)
| Method | Path                | Auth | Role    |
|--------|---------------------|------|---------|
| GET    | `/search`           | —    | — | List students (freelancers) with filters. |
| GET    | `/:id`              | —    | — | Public profile. |
| PATCH  | `/me`                | ✅   | — | Update profile. **Email cannot be changed.** |
| POST   | `/me/verification`  | ✅   | student | Multipart `idCard` file. Creates pending verification request. |

## Gigs (`/api/gigs`)
| Method | Path          | Auth | Role    |
|--------|---------------|------|---------|
| GET    | `/`           | —    | — | Search & filter (`q`, `skill`, `minPrice`, `maxPrice`, `minRating`, `sort`, `page`, `limit`). |
| GET    | `/:id`        | —    | — | Gig detail. |
| POST   | `/`           | ✅   | student | Create gig. |
| PATCH  | `/:id`        | ✅   | owner/admin | Update. |
| DELETE | `/:id`        | ✅   | owner/admin | Soft-delete. |

## Orders (`/api/orders`)
| Method | Path                       | Auth | Role    |
|--------|----------------------------|------|---------|
| GET    | `/`                        | ✅   | — | My orders (filter by `status`, `role`). |
| POST   | `/`                        | ✅   | client | `{ gigId, requirements }` — creates order + pending payment + chat. |
| GET    | `/:id`                     | ✅   | parties/admin | Order detail. |
| POST   | `/:id/confirm-payment`     | ✅   | client | Moves payment to `in_escrow`. |
| POST   | `/:id/deliver`             | ✅   | student | Mark as delivered. |
| POST   | `/:id/approve`             | ✅   | client | Releases escrow → `released`, generates receipt number. |
| POST   | `/:id/dispute`             | ✅   | parties | Open a dispute. |

## Payments (`/api/payments`)
| Method | Path                 | Auth | Description |
|--------|----------------------|------|-------------|
| GET    | `/`                  | ✅   | List mine. |
| GET    | `/:id/receipt`       | ✅   | Streams PDF receipt (released/refunded only). |

## Reviews (`/api/reviews`)
| Method | Path | Auth | Role    |
|--------|------|------|---------|
| GET    | `/`  | —    | — | Filter by `?student=` or `?gig=`. |
| POST   | `/`  | ✅   | client | `{ orderId, rating, comment }` — only after `completed`. |

## Messages (`/api/messages`)
| Method | Path                                             | Auth |
|--------|--------------------------------------------------|------|
| GET    | `/conversations`                                 | ✅   |
| GET    | `/conversations/by-order/:orderId`               | ✅   |
| GET    | `/conversations/:conversationId/messages`        | ✅   |
| POST   | `/conversations/:conversationId/messages`        | ✅   |

Real-time: connect Socket.io with `auth.token = <jwt>`, then `conv:join`,
`message:send`, `typing`. Server emits `message:new` and `typing`.

## Notifications (`/api/notifications`)
| Method | Path         | Auth |
|--------|--------------|------|
| GET    | `/`          | ✅   |
| POST   | `/read-all`  | ✅   |

## Admin (`/api/admin`)
All require `admin` role.

| Method | Path                                 | Description |
|--------|--------------------------------------|-------------|
| GET    | `/analytics`                         | Platform KPIs. |
| GET    | `/users`                             | Filter `role`, `status`, `q`. |
| PATCH  | `/users/:id/status`                  | `{ status: active \| deactivated \| banned }`. |
| GET    | `/verifications`                     | Pending student verifications. |
| POST   | `/verifications/:id/review`          | `{ action: approve \| reject, note }`. |
| GET    | `/disputes`                          | All disputes. |
| POST   | `/disputes/:id/resolve`              | `{ action: release \| refund, note }`. |
