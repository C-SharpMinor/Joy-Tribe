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
   - **Tab 1: Live Poll** — Displays the currently active poll; 1-tap anonymous vote (1 vote per browser via `localStorage` flag + IP rate limit); shows live percentage bar after voting.
   - **Tab 2: Live Show** — Submit a message tagged as `Guest Question`, `Shoutout / Birthday`, or `Hot Take` (optional name/location, optional "Stay Anonymous" toggle, max 280 chars).
   - **Tab 3: Topics & Brown's Couch** — Submit a topic request or async personal story for *Brown's Couch* with a broad category selector (`Marriage`, `Culture`, `Parenting`, `Career`, `Other`) and an anonymous toggle.

2. **Producer & Reader Desk (`/admin/live`) — Private (JWT Protected)**
   - **Incoming Queue:** Real-time feed of `pending` submissions with 1-click **Approve**, **Reject**, and **Mark as Read** buttons.
   - **J's Reader Panel:** Clean, high-contrast list showing *only* `approved` items for the on-set reader to read aloud without scrolling through trolls.
   - **Poll Launcher:** Create a poll (question + 2–4 options), toggle **Go Live** (only 1 poll active at a time), and **Close Poll**.

3. **Producer Topic Insights (`/admin/topics`) — Private (JWT Protected)**
   - Groups `Topics & Brown's Couch` submissions by category card, showing total submission count and expandable viewer quotes/stories.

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
- `POST /api/submissions` — Public (rate-limited: 5 req/min per IP). Validates & saves submission; notifies admin SSE stream.
- `GET /api/polls/active` — Public. Returns the active poll and current vote counts.
- `POST /api/polls/:id/vote` — Public (rate-limited: 10 req/min per IP). Atomically increments chosen option vote (`$inc`) and broadcasts updated totals via SSE.
- `POST /api/admin/login` — Verifies admin password against env hash; returns JWT.
- `GET /api/admin/submissions?status=pending` — Admin only.
- `PATCH /api/admin/submissions/:id` — Admin only. Updates status (`approved` / `read` / `rejected`) and broadcasts via SSE.
- `POST /api/admin/polls` & `PATCH /api/admin/polls/:id/activate` — Admin only.
- `GET /api/admin/topics/summary` — Admin only. MongoDB aggregation grouping topic/story submissions by category with counts.
- `GET /api/stream` — Public SSE endpoint for live poll updates; `GET /api/admin/stream` for Producer/Reader queue updates.