# Joy Tribe — Security, Error-Handling & Broadcast Resilience Audit (`AUDIT.md`)

> **Scope:** Full-stack audit of `server/` (Express 5 + Mongoose + SSE + JWT) and `client/` (React 19 + Vite + Tailwind CSS v4)  
> **Context:** Live daily TV & YouTube talk show (*The Morayo Show* & *Brown's Couch*) with sudden QR-code traffic bursts from mobile audiences (including congested 3G/4G & CGNAT networks).

---

## Executive Summary & Priority Matrix

The core architecture is clean, readable, and already follows strong baseline practices (`helmet`, `bcrypt`, atomic `$inc` poll voting, Mongoose schema validation, no stack-trace leaks in production, JWT-protected `/api/admin/*` routes, and friendly viewer network error states).

However, **before a high-traffic live broadcast or MAB Studios pitch**, there are critical gaps around **token revocation**, **SSE connection limits**, **unbounded database queries**, **missing fetch timeouts**, and **CGNAT mobile rate-limiting** that you should be prepared for.

| Priority | Category | Issue | Where |
| :--- | :--- | :--- | :--- |
| **P0 — Fix Before Live Scale** | Resilience | Unbounded `Submission.find()` / `Poll.find()` loads entire history forever | `server/src/controllers/submissionController.ts`, `pollController.ts` |
| **P0 — Fix Before Live Scale** | Security | Unbounded public SSE connections (`GET /api/stream`) — DoS risk | `server/src/utils/sseManager.ts`, `streamRoutes.ts` |
| **P0 — Fix Before Live Scale** | Slow Network | Zero `AbortController` fetch timeouts (requests can hang forever) | `client/src/lib/api.ts` |
| **P0 — Fix Before Live Scale** | Security | Old admin JWTs stay valid for up to 12h after password change | `server/src/controllers/adminAuthController.ts`, `requireAdmin.ts` |
| **P1 — Fix Soon** | Error Handling | No React `ErrorBoundary` (runtime crash = blank black screen) | `client/src/App.tsx`, `client/src/main.tsx` |
| **P1 — Fix Soon** | Mobile Reality | Strict IP rate limits (`5/min`, `10/min`) can block shared CGNAT mobile networks | `server/src/middleware/rateLimiter.ts`, `server.ts` |
| **P1 — Fix Soon** | Reliability | `/api/health` returns `200` even when MongoDB is disconnected | `server/src/server.ts`, `server/src/config/db.ts` |
| **P1 — Fix Soon** | Slow Network | Admin SSE hammers server every fixed `2.5s` on outage (no backoff) | `client/src/lib/adminSse.ts` |
| **P1 — Fix Soon** | Error Handling | Admin pages still show raw `"Failed to fetch"` + `Promise.all` fails all-or-nothing | `client/src/hooks/useAdminLiveDesk.ts`, `AdminLoginPage.tsx` |
| **P2 — Hardening** | Security | Admin JWT in `localStorage` + missing CSP header | `client/src/lib/authStorage.ts`, `client/vercel.json` |
| **P2 — Hardening** | Reliability | Datacenter IPs may get YouTube consent/bot walls on `/live` scrape | `server/src/controllers/liveStatusController.ts` |
| **P2 — Hardening** | Slow Network | Retry after dropped response can create duplicate submissions | `server/src/controllers/submissionController.ts` |

---

## 1. Security Issues

### S1. Old Admin JWTs Remain Valid After Changing Password (High)
* **Files:** [`adminAuthController.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/server/src/controllers/adminAuthController.ts#L54-L106), [`requireAdmin.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/server/src/middleware/requireAdmin.ts#L34-L40), [`adminConfig.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/server/src/models/adminConfig.ts)
* **Risk:** Rotating the password updates `AdminConfig.passwordHash`, but any JWT already issued stays valid for `JWT_EXPIRES_IN` (12 hours). If a laptop is left logged in or a token leaks, changing the password does **not** revoke the attacker's session.
* **Fix:** Add a `tokenVersion: Number` (default `1`) field to `AdminConfig`, increment it (`$inc: { tokenVersion: 1 }`) on password change, embed `tokenVersion` in the JWT payload, and verify it in `requireAdmin` (cached in memory for 30s and invalidated on password change).

### S2. Unbounded Public SSE Connections — Memory & Socket Exhaustion (High)
* **Files:** [`sseManager.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/server/src/utils/sseManager.ts#L15-L69), [`streamRoutes.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/server/src/routes/streamRoutes.ts)
* **Risk:** `GET /api/stream` has no rate limiter, no per-IP connection cap, and no global connection cap. A single bad actor opening thousands of `EventSource` connections can exhaust Node's memory or OS file descriptors and knock all legitimate viewers offline mid-show.
* **Fix:**
  1. Cap max concurrent SSE connections per IP (e.g., `5–10` per IP, accounting for shared Wi-Fi) and a global cap (e.g., `2,500`) returning `503 Service Unavailable` gracefully when exceeded.
  2. Set `req.socket.setTimeout(0)` and `server.keepAliveTimeout` intentionally so reverse proxies don't leave ghost sockets open.

### S3. `CORS_ORIGIN` Fail-Open If `NODE_ENV` Is Unset & Missing Global Read Rate Limit (Medium)
* **Files:** [`server.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/server/src/server.ts#L42-L55), [`pollRoutes.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/server/src/routes/pollRoutes.ts)
* **Risk:** If a hosting platform deploys without `NODE_ENV=production` explicitly set and `CORS_ORIGIN` is blank, CORS allows **every** origin. Additionally, `GET /api/polls/active`, `GET /api/live-status`, and `GET /api/admin/*` (aside from login/password) have no rate limiter.
* **Fix:** Explicitly allow open CORS only when `process.env.NODE_ENV === 'development'`, and add a generous global rate limiter (e.g., `120 req/min` per IP) on `/api`.

### S4. `trust proxy` Hop Mismatch & Nigerian Mobile CGNAT Collisions (Medium-High)
* **Files:** [`server.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/server/src/server.ts#L19), [`rateLimiter.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/server/src/middleware/rateLimiter.ts)
* **Risk:**
  1. If you ever place Cloudflare in front of Render/Railway (2 proxies instead of 1), `app.set('trust proxy', 1)` reads Cloudflare's proxy IP rather than the viewer's IP—causing all viewers to share one 5-req/min rate limit!
  2. Mobile carriers (MTN, Airtel, Glo, 9mobile) frequently place hundreds of real phones behind one shared CGNAT IPv4 address. During a live poll spike, `10 votes/min per IP` can unfairly block real fans watching from the same neighborhood or office Wi-Fi!
* **Fix:** Raise `voteLimiter` to ~`30–40 req/min` per IP (since `localStorage` already blocks casual repeat taps per browser), or pair IP limiting with a lightweight anonymous signed cookie/device token. Verify exact proxy hop count for your production host.

### S5. Admin JWT Stored in `localStorage` & Missing Content Security Policy (Medium)
* **Files:** [`authStorage.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/client/src/lib/authStorage.ts), [`vercel.json`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/client/vercel.json)
* **Risk:** Storing the admin JWT in `localStorage` makes it readable by JavaScript if any XSS vulnerability is ever introduced. `vercel.json` currently sets no security headers (`Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`).
* **Fix:** Add strict response headers in `client/vercel.json`, and in V2 consider moving the admin JWT to an `HttpOnly; Secure; SameSite=Strict` cookie (which also removes the need for `fetch`-based SSE header streaming in `adminSse.ts`).

### S6. Missing Pre-Validation on Submission ID & Startup Secrets (Low-Medium)
* **Files:** [`submissionController.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/server/src/controllers/submissionController.ts#L133-L155), [`server.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/server/src/server.ts#L81-L88)
* **Risk:**
  1. `updateSubmissionStatus` doesn't call `mongoose.isValidObjectId(id)` before querying (relying on `CastError` normalization in `errorHandler`, which leaks the raw rejected value in `"Invalid _id: ..."`).
  2. Missing `JWT_SECRET` or `ADMIN_PASSWORD_HASH` isn't checked at boot—only discovered at login time with a `500`.
* **Fix:** Validate `mongoose.isValidObjectId(id)` explicitly in `updateSubmissionStatus`, and validate `JWT_SECRET` at server startup alongside `MONGO_URI`.

---

## 2. Badly Done or Missing Error States

### E1. No React `ErrorBoundary` Anywhere (High)
* **Files:** [`App.tsx`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/client/src/App.tsx), [`main.tsx`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/client/src/main.tsx)
* **Problem:** If any component throws a runtime error (e.g., corrupted JSON in `localStorage`, unexpected null from a future API change, or a mobile Safari quirk), React unmounts the whole tree leaving viewers or producers staring at a blank `#110E0D` obsidian screen.
* **Fix:** Add a styled `StudioErrorBoundary` wrapping `<App />` with a friendly *"Something went wrong — Reload page"* button.

### E2. Admin Desk Still Surfaces Raw `"Failed to fetch"` & Fails All-or-Nothing (High)
* **Files:** [`useAdminLiveDesk.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/client/src/hooks/useAdminLiveDesk.ts#L88-L128), [`AdminLoginPage.tsx`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/client/src/pages/AdminLoginPage.tsx#L53), [`AdminPasswordPage.tsx`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/client/src/pages/AdminPasswordPage.tsx#L63), [`CreatePollModal.tsx`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/client/src/components/CreatePollModal.tsx#L80)
* **Problem:**
  1. Viewer pages now normalize network errors cleanly via `isNetworkError()`, but admin hooks/pages still display raw browser `err.message` (`"Failed to fetch"` / `"Load failed"`).
  2. `useAdminLiveDesk` loads submissions and polls via `Promise.all()`. If one endpoint fails transiently, *both* fail and the producer sees no data.
* **Fix:** Reuse `isNetworkError()` across all admin catch blocks with producer-friendly copy (*"Connection to server interrupted. Check studio Wi-Fi and tap Retry."*) and use `Promise.allSettled()` so partial data still renders.

### E3. Ambiguous `401` on Admin Password Change vs. Session Expiry (Medium)
* **Files:** [`adminAuthController.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/server/src/controllers/adminAuthController.ts#L90), [`AdminPasswordPage.tsx`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/client/src/pages/AdminPasswordPage.tsx#L61)
* **Problem:** Both an expired JWT (from `requireAdmin`) and a mistyped current password return HTTP `401`. Currently `AdminPasswordPage` doesn't force logout on `401` so mistyped passwords show inline—which means if the admin's JWT *did* expire, they see `"Session expired. Please log in again."` without being redirected to `/admin/login`.
* **Fix:** Return `400` (or include an error code like `INVALID_CURRENT_PASSWORD`) when `currentPassword` doesn't match, and redirect cleanly to `/admin/login` on genuine `401` token expiry.

### E4. Poll Closed Mid-Vote Leaves Stale Card Interactive Until Reload (Medium)
* **Files:** [`LivePollTab.tsx`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/client/src/components/LivePollTab.tsx#L114-L125)
* **Problem:** If a producer closes or deletes a poll right before a viewer taps an option—and the viewer's SSE stream briefly missed the `poll:closed` frame—the vote returns `400 "This poll is currently closed"` or `404 "Poll not found"`, yet the stale poll remains on screen.
* **Fix:** When `castPollVote` throws `ApiError` with status `404` or message containing `"closed"`, automatically call `onRetry()` to refresh active polls and show a gentle toast *"That poll just closed."*

### E5. Rate-Limit (`429`) Responses Lack Friendly Cooling-Off Feedback (Medium)
* **Files:** [`LiveShowTab.tsx`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/client/src/components/LiveShowTab.tsx), [`TopicsTab.tsx`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/client/src/components/TopicsTab.tsx), [`LivePollTab.tsx`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/client/src/components/LivePollTab.tsx)
* **Problem:** Rate-limit `429` responses display inside the same red error box as failures without surfacing how long to wait.
* **Fix:** Detect `err instanceof ApiError && err.status === 429`, show a calm amber notice (not angry red), and optionally read the `Retry-After` header to count down cleanly.

### E6. Missing Automatic Recovery When Internet Returns (`online` Event) (Low-Medium)
* **Files:** [`useLivePoll.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/client/src/hooks/useLivePoll.ts), [`AdminDeskProvider.tsx`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/client/src/context/AdminDeskProvider.tsx)
* **Problem:** If a viewer loads `/` in an elevator (offline) and gets the error card, regaining signal 5 seconds later still forces them to manually click `Try Again`.
* **Fix:** Register `window.addEventListener('online', reload)` inside `useLivePoll` and `useAdminLiveDesk` so the UI silently recovers the instant connectivity returns.

---

## 3. Catering for Longer Responses (Slow Network & Server Cold Starts)

### L1. No Request Timeouts — Hanging Promises Can Freeze Buttons Forever (High)
* **Files:** [`client/src/lib/api.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/client/src/lib/api.ts#L38)
* **Problem:** Browser `fetch()` has no built-in timeout (Chrome waits up to 300 seconds!). On degraded 3G/4G towers or half-open mobile sockets, clicking `"Vote"` or `"Send to Studio"` can leave the button permanently disabled on `"Voting…"` / `"Sending to Studio…"` for minutes.
* **Fix:** Add an `AbortController` timeout (e.g., `12_000ms` for votes/submissions, `15_000ms` for initial loads) inside `request()` and `loginAdmin()`, and ensure `AbortError` maps cleanly inside `isNetworkError()` so the viewer gets the friendly retry message and `Retry` button within ~12 seconds instead of staring at a frozen spinner.

### L2. No "Taking Longer Than Usual" Patience Feedback (High)
* **Files:** [`LivePollTab.tsx`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/client/src/components/LivePollTab.tsx), [`LiveShowTab.tsx`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/client/src/components/LiveShowTab.tsx), [`TopicsTab.tsx`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/client/src/components/TopicsTab.tsx)
* **Problem:** While `SplashScreen` already shows `"Connecting to studio…"` after `2.3s`, forms and poll skeletons give no reassurance if the backend takes 4–8 seconds (e.g., during cold starts or heavy traffic).
* **Fix:** Add a lightweight `useSlowRequest(loading, 3500)` hook that displays a calm sub-caption (*"Still reaching the studio — hang tight…"*) when any fetch or form submission exceeds `3.5s`.

### L3. Fixed `2.5s` Admin SSE Reconnect Hammer (High)
* **Files:** [`client/src/lib/adminSse.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/client/src/lib/adminSse.ts#L12-L28)
* **Problem:** If the backend restarts or experiences a 60-second hiccup, every admin tab retries `/api/admin/stream` every `2,500ms` rigidly. Combined with `useAdminLiveDesk`'s `syncAll()` on reconnect, this creates unnecessary load spikes.
* **Fix:** Replace the constant delay with exponential backoff + random jitter (`1.5s → 3s → 6s → 12s → max 30s`), resetting to `0` on successful connection or browser `online` event.

### L4. Duplicate Submissions on Slow/Dropped Response Packets (Medium)
* **Files:** [`submissionController.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/server/src/controllers/submissionController.ts#L41-L100), [`LiveShowTab.tsx`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/client/src/components/LiveShowTab.tsx), [`TopicsTab.tsx`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/client/src/components/TopicsTab.tsx)
* **Problem:** On patchy cellular networks, `POST /api/submissions` can reach MongoDB and save, while the HTTP `201` response drops before reaching the viewer's phone. The viewer sees *"That didn't go through… retry"*, taps `Retry`, and creates a duplicate entry in the Producer Queue.
* **Fix:** Have the server check for an identical `(type, content, senderName)` created within the last `30 seconds` (or accept an optional `Idempotency-Key` header) and return the existing `200/201` submission instead of creating a duplicate!

### L5. Sub-Page Background Image Prefetching on Slow Mobile Data (Low-Medium)
* **Files:** [`client/index.html`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/client/index.html)
* **Problem:** `tms-logo.png` and `morayo-hero-cutout.webp` are preloaded, so `/` opens fast—but navigating to `/live-show` or `/browns-couch` on 3G can briefly flash solid `#110E0D` while `live-show-bg.webp` (`99 KB`) or `topic-request-bg.webp` (`197 KB`) downloads.
* **Fix:** Warm the browser cache gently with `requestIdleCallback` (skipped when `navigator.connection?.saveData === true`) after the Home Hero finishes rendering.

---

## 4. Broadcast-Day & Operational Failure Modes Missing Today

### F1. Unbounded MongoDB Queries Will Degrade Admin Desk Over Time (Critical)
* **Files:** [`submissionController.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/server/src/controllers/submissionController.ts#L123), [`pollController.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/server/src/controllers/pollController.ts#L105), [`submission.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/server/src/models/submission.ts#L85)
* **Problem:** `Submission.find(filter).sort({ createdAt: -1 })` and `Poll.find().sort({ createdAt: -1 })` have **no `.limit()` and no pagination**. After a few weeks of live shows (thousands of submissions), opening `/admin/live` will pull megabytes of historical rows on every page load and every SSE reconnect! Also `submissionSchema` only indexes `{ createdAt: -1 }` (missing compound indexes on `status` and `type`).
* **Fix:**
  1. Add compound indexes: `{ status: 1, createdAt: -1 }` and `{ type: 1, status: 1, createdAt: -1 }`.
  2. Cap default admin query to recent items (e.g., `?limit=150` + optional `?since=` or "Load older" pagination) and add a `"Clear / Archive Show"` or date-range filter for daily broadcasts.

### F2. `/api/health` Reports `200 OK` When Database Is Disconnected & Missing Mongoose Timeouts (High)
* **Files:** [`server.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/server/src/server.ts#L64-L71), [`db.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/server/src/config/db.ts)
* **Problem:**
  1. `/api/health` always returns HTTP `200` even if `mongoose.connection.readyState !== 1`. Cloud load balancers (Render, Fly.io, Railway) only pull unhealthy nodes out of rotation on non-2xx responses!
  2. `mongoose.connect()` uses default `30s` server selection timeout and logs no `disconnected`/`reconnected` events.
* **Fix:** Return HTTP `503` from `/api/health` when `readyState !== 1`, configure `serverSelectionTimeoutMS: 8000` and `socketTimeoutMS: 20000`, and log `mongoose.connection` error/disconnect events.

### F3. Graceful Shutdown Can Hang & Missing Process Crash Handlers (Medium-High)
* **Files:** [`server.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/server/src/server.ts#L90-L100)
* **Problem:** `server.close()` waits indefinitely if an HTTP keep-alive connection stays open, and there are no `unhandledRejection` / `uncaughtException` handlers to log fatal errors cleanly before restart.
* **Fix:** Add an `8s` force-exit timer (`setTimeout(() => process.exit(1), 8000).unref()`) inside `shutdown()` and register structured `unhandledRejection` / `uncaughtException` logging.

### F4. YouTube `/live` HTML Scraping Fragility on Cloud Datacenter IPs (Medium-High)
* **Files:** [`liveStatusController.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/server/src/controllers/liveStatusController.ts)
* **Problem:** Zero-key scraping of `https://www.youtube.com/@morayoafolabibrownoffcial/live` works cleanly in many setups, *but* YouTube occasionally serves a cookie-consent interstitial or CAPTCHA to shared cloud datacenter IPs (AWS/GCP/Render), which causes `isLive` to silently read `false` (`"WE'RE NOT LIVE RIGHT NOW"`) even while Morayo is live on air!
* **Fix (Recommended Before Major Shows):** Configure free YouTube Data API v3 env vars (`YOUTUBE_API_KEY` + `YOUTUBE_CHANNEL_ID`) in `server/.env`—[`liveStatusController.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/server/src/controllers/liveStatusController.ts) already auto-switches to the official API when present, caching for 3 minutes (~480 calls/day, well under the 10,000-unit free daily quota when using `channels`/`playlistItems` or live-hours gating). Optionally add a manual "Force On Air" override in the Admin Dashboard as a broadcast failsafe.

### F5. Single-Instance In-Memory State Caveat (Medium — Architecture Note)
* **Files:** [`sseManager.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/server/src/utils/sseManager.ts), [`rateLimiter.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/server/src/middleware/rateLimiter.ts), [`liveStatusController.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/server/src/controllers/liveStatusController.ts)
* **Problem:** SSE client pools, rate-limiter counters, and the YouTube status cache all live in Node's process memory. This works great on **1 always-on instance**, but if you ever scale to `2+` backend replicas without Redis Pub/Sub + Redis rate-limit store, poll votes and producer approvals won't broadcast to clients connected to the other replica!
* **Fix:** Keep the backend pinned to `1` generously sized always-on instance for V1; introduce Redis before enabling horizontal autoscaling.

### F6. Multi-Tab Vote Sync & Unbounded `voteStorage` Growth (Low)
* **Files:** [`client/src/lib/voteStorage.ts`](file:///home/antigravity/C-SharpMinor/Joy-Tribe/client/src/lib/voteStorage.ts)
* **Problem:** `joy_tribe_voted_polls` keeps every poll ID ever voted on indefinitely and doesn't listen to the browser `storage` event to sync two tabs open simultaneously.
* **Fix:** Trim stored poll map to the most recent `100` poll IDs on write and optionally listen to `window.addEventListener('storage', ...)` in `LivePollTab`.

---

## Suggested Implementation Order for Hardening Pass

1. **Quick Wins (1–2 hours):** `AbortController` fetch timeouts in `api.ts`, React `ErrorBoundary`, `useSlowRequest` patience hints, `online` auto-reload, admin `isNetworkError()` copy, `AdminDesk` `Promise.allSettled()`, `/api/health` returning `503` on DB down, and `JWT_SECRET` boot check.
2. **Pre-Broadcast Scale Must-Haves (2–3 hours):** Admin submission pagination/limits + compound MongoDB indexes, SSE per-IP & global connection caps, `AdminConfig.tokenVersion` JWT revocation on password change, exponential backoff in `adminSse.ts`, and CGNAT-friendly rate-limit tuning.
3. **Production Ops Hardening (1 hour):** Configure `YOUTUBE_API_KEY` + `YOUTUBE_CHANNEL_ID`, add security headers to `client/vercel.json`, and add `30s` duplicate-submission protection.
