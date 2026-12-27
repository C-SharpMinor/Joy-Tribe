# Joy Tribe — V1 MVP Specification

## 1. Purpose
A lightweight, zero-login web app for *The Morayo Show* and *Brown's Couch* that lets online viewers participate in live polls, send guest questions/shoutouts via QR code, and submit async stories—while giving producers and the on-set online reader ("J") a clean, moderated dashboard.

## 2. Tech Stack
- **Frontend:** React (Vite) + Tailwind CSS
- **Backend:** Node.js + Express
- **Database:** MongoDB + Mongoose
- **Real-Time:** Server-Sent Events (SSE) for one-way live updates (Reader Desk & Live Poll results)
- **Security:** `express-rate-limit`, `helmet`, `cors`, JWT auth (Admin/Producer only)

## 3. Scope Guardrails
- **IN V1:** No-login QR viewer form, live anonymous polls, Producer/Reader approval queue, Admin-only Topic Insights cards.
- **OUT OF V1 (Do NOT build):** Public user accounts, public comment threads/forums, real-time AI clustering, mobile native app.

## 4. The 3 Views
1. **Viewer QR View (`/`) — Public, Mobile-First**
   - **Tab 1: Live Poll** — Displays currently active polls; 1-tap anonymous vote (1 vote per browser via `localStorage` flag + CGNAT-friendly IP rate limit); shows live percentage bar after voting.
   - **Tab 2: Live Show** — When Morayo is live on YouTube (`GET /api/live-status`), lets viewers submit a message tagged as `Guest Question`, `Shoutout / Birthday`, or `Hot Take` (optional name/location, optional "Stay Anonymous" toggle, max 280 chars). When off-air, hides the form and side copy and shows the studio offline notice.
   - **Tab 3: Request A Topic (Brown's Couch & Show Topic Request)** — Submit a topic request or async personal story for *Brown's Couch* with a broad category selector (`Marriage`, `Culture`, `Parenting`, `Career`, `Other`) and an anonymous toggle.

2. **Producer Control Center (`/admin/*`) — Private (JWT Protected + `tokenVersion` Revocation)**
   - **Central Dashboard (`/admin/live`):** Interactive **Polls Donut Chart** (Live vs. Not Live) and **Topics & Stories Bar Chart** (strictly **approved** Brown's Couch vs. Show Topic Requests), plus categorized **Live Show Messages** (`Guest Question`, `Shoutout / Birthday`, `Hot Take`) displaying approved on-air cards with 1-click **Mark as Read** and a **Read History** toggle with per-card **Delete**.
   - **Incoming Queue (`/admin/queue`):** Dedicated real-time moderation feed of `pending` submissions. Live Show messages have **Approve**, **Mark Read**, and **Reject**; Brown's Couch & Show Topic Requests have strictly **Approve** and **Reject** (and only enter the Bar Chart / `/admin/topics` after approval).
   - **Polls Manager (`/admin/polls`):** Dedicated poll management with **Live** and **Not Live** sub-navs, a link-style `"Create new poll"` modal trigger, independent **Go Live / Close Poll** toggles, and safe **Delete Poll** controls.
   - **Topics & Stories Drill-Down (`/admin/topics?type=...`):** Reached by clicking either bar on the Dashboard chart (or `Topics` in the mobile dock); displays strictly **approved** Brown's Couch Stories or Show Topic Requests filtered by category sub-navs (`All`, `Marriage`, `Culture`, `Parenting`, `Career`, `Other`), with no status pills and a **Remove** control.
   - **Change Password (`/admin/password`):** Authenticated-only password rotation (removed from `/admin/login`); increments `AdminConfig.tokenVersion`, evicts active admin SSE streams, and signs the admin out cleanly upon success.

## 5. MongoDB Schemas
### `Submission`
- `type`: `"live_question" | "shoutout" | "hot_take" | "topic_idea" | "browns_couch"` (required)
- `category`: `"Marriage" | "Culture" | "Parenting" | "Career" | "Other"` (optional, used for async/topics)
- `content`: String (required, trimmed, max 500 chars)
- `senderName`: String (default `"Anonymous"`)
- `location`: String (optional, e.g. `"London, UK"` or `"Lagos"`)
- `isAnonymous`: Boolean (default `false`)
- `status`: `"pending" | "approved" | "read" | "rejected"` (default `"pending"`)
- `createdAt`: Date (indexed)

### `Poll`
- `question`: String (required, max 160 chars)
- `options`: `[{ label: String, votes: Number (default 0) }]`
- `isActive`: Boolean (default `false`, indexed)
- `createdAt`: Date

## 6. Core API Routes
- `POST /api/submissions` — Public (rate-limited: 5 req/min per IP). Validates & saves submission; notifies admin SSE stream (`submission:created`).
- `GET /api/polls/active` — Public. Returns all currently active polls and current vote counts.
- `POST /api/polls/:id/vote` — Public (rate-limited: 35 req/min per IP for mobile CGNAT resilience). Atomically increments chosen option vote (`$inc`) and broadcasts updated totals via SSE.
- `POST /api/admin/login` — Public (rate-limited). Verifies admin password against DB/env hash; returns `tokenVersion`-stamped JWT.
- `POST /api/admin/change-password` — Admin only (JWT protected + rate-limited). Verifies current password (`400` if incorrect), updates stored bcrypt hash, increments `tokenVersion` to immediately revoke prior JWTs, and disconnects stale admin SSE streams.
- `GET /api/admin/submissions?status=pending` — Admin only.
- `PATCH /api/admin/submissions/:id` — Admin only. Validates ObjectId, updates status (`approved` / `read` / `rejected`), and broadcasts `submission:updated` via SSE.
- `DELETE /api/admin/submissions/:id` — Admin only. Validates ObjectId, permanently deletes a submission (used to clean Read History), and broadcasts `submission:deleted` via SSE.
- `GET /api/admin/polls`, `POST /api/admin/polls`, `PATCH /api/admin/polls/:id/activate`, `PATCH /api/admin/polls/:id/close`, `DELETE /api/admin/polls/:id` — Admin only. Deleting an active poll broadcasts `poll:closed` (and `poll:deleted`) via SSE.
- `GET /api/admin/topics/summary` — Admin only. MongoDB aggregation grouping **approved** topic/story submissions by category with counts.
- `GET /api/live-status` — Public (cached 60s server-side; supports optional `FORCE_YOUTUBE_LIVE=true` env override). Checks whether Morayo Afolabi-Brown's official YouTube channel (`@morayoafolabibrownoffcial`, configurable via `YOUTUBE_CHANNEL_HANDLE` or optional `YOUTUBE_API_KEY` + `YOUTUBE_CHANNEL_ID`) is currently live on air (`{ isLive: boolean, checkedAt: string }`).
- `GET /api/stream` — Public SSE endpoint (capped per-IP & globally) for live poll updates; `GET /api/admin/stream` for real-time Producer queue/moderation/deletion updates.

## 7. Error Handling & Resilience
- **Custom Error Class (`src/utils/AppError.ts`):** Extends `Error` with `statusCode: number` and `isOperational: boolean` so controllers can throw clean HTTP errors (e.g., `new AppError("Poll not found", 404)`).
- **Async Error Forwarding:** Wrap async controllers in an `asyncHandler` utility (or use Express 5's native async rejection handling) so rejected promises always reach the error middleware instead of crashing the server.
- **404 Handler:** Catch-all middleware after all routes that forwards `new AppError("Route not found", 404)` to `next()`.
- **Centralized Error Middleware (`src/middleware/errorHandler.ts`):** 4-argument Express middleware `(err, req, res, next)` that:
  - Normalizes Mongoose `ValidationError` / `CastError` -> `400 Bad Request`
  - Normalizes JWT `JsonWebTokenError` / `TokenExpiredError` -> `401 Unauthorized`
  - Returns a consistent JSON shape: `{ success: false, message: string }`
  - Logs full errors on the server, and **never** sends `err.stack` when `NODE_ENV === "production"`.
- **Slice 8 Verification:** Explicitly test `400` (bad payload / invalid ObjectId), `401` (missing/bad JWT), `404` (unknown route), `429` (rate limit), and `500` (forced internal error—confirming no stack trace leaks).

## 8. Slice,Focus & What You Will Build,Definition of Done (Verification)
Slice 1: Backend Setup & Public Submissions,"Express app skeleton, MongoDB connection, helmet/cors, express-rate-limit, centralized error handler, Submission schema, and POST /api/submissions.",You can send a valid submission via Thunder Client/cURL and see it in MongoDB; invalid payloads return 400; sending 6+ requests in a minute triggers 429 rate limiting.

Slice 2: Admin Auth & Moderation Queue,"POST /api/admin/login (JWT), requireAdmin middleware, GET /api/admin/submissions?status=..., and PATCH /api/admin/submissions/:id (Approve, Reject, Mark as Read).",Unauthenticated requests to /api/admin/* return 401; logging in returns a valid JWT that lets you filter pending items and update statuses.

Slice 3: Live Polls & Topic Insights API,"Poll schema, admin routes to create/activate/close polls (supporting multiple simultaneous active polls), public GET /api/polls/active & atomic $inc POST /api/polls/:id/vote, and GET /api/admin/topics/summary MongoDB aggregation.",Activating a new poll automatically deactivates the previous one; voting increments counts cleanly; /topics/summary returns grouped counts and messages by category.

Slice 4: Real-Time Engine (SSE),"Public GET /api/stream (broadcasts live poll updates) and protected GET /api/admin/stream (broadcasts new incoming submissions and approved cards for J's panel), including client disconnect cleanup.",Approving a submission or casting a vote immediately pushes a JSON event to an open SSE listener without refreshing.

Slice 5: Viewer QR View (/),"React (Vite) + Tailwind setup, mobile-first layout with 3 tabs (Live Poll, Live Show, Topics & Brown's Couch), anonymous toggle, character counter, localStorage vote lock, and live poll percentage bars via SSE.","Scanning/opening / on your phone lets you vote once, watch bars update live from another device, and submit both live and async messages smoothly."

Slice 6: Producer & Reader Desk (/admin/live),"Admin login page, protected routes, Incoming Queue (1-click Approve/Reject/Read), J's Reader Panel (high-contrast approved cards only), and Poll Launcher—all wired to the SSE streams.",Submitting a question on your phone pops it into the Producer Queue on your laptop in real time; clicking Approve flashes it immediately onto J's Reader Panel.

Slice 7: Producer Topic Insights (/admin/topics),"Admin-only dashboard displaying category cards (Marriage, Culture, Parenting, Career, Other) with submission counts and expandable viewer stories/quotes.",Submitting a Brown's Couch story or topic idea from / immediately reflects in the right category card count and list on /admin/topics.

"Slice 8: Stress-Test, QR Polish & Deployment","Deploy frontend and always-on backend (no cold-start sleep delays), lock down production CORS/env vars, generate a clean QR code pointing to /, run a 3-device live test (phone + laptop + tablet), and record your 60-second pitch demo.","All 3 views run live on public HTTPS URLs with zero console errors, passing a simultaneous multi-device test ready to send to MAB Studios."