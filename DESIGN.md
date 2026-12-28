# Joy Tribe — Visual & Interaction Design System (`DESIGN.md`)

> **Product:** Joy Tribe — Live Audience Companion for *The Morayo Show* & *Brown's Couch*  
> **Brand Reference:** [themorayoshow.com](https://themorayoshow.com)  
> **Visual Direction:** Warm Editorial Dark Studio  
> **Scope:** Public Viewer Experience (`/`, `/live-show`, `/browns-couch`) & Producer Admin Dashboard (`/admin/login`, `/admin/live`, `/admin/queue`, `/admin/polls`, `/admin/topics`, `/admin/password`)  
> **Target Audience:** Live TV & YouTube viewers joining primarily via on-screen QR code on mobile phones, plus on-set producers and readers managing live studio engagement on laptop/tablet.

---

## 1. Brand Soul & Design Principles

*The Morayo Show* is Africa's premier daily talk show—warm, bold, fearless, deeply conversational, and distinctly Lagos-to-the-world. The UI must feel like stepping onto a lit television studio floor rather than filling out a generic web form.

1. **Physical Depth Over Flatness:** Foreground photography (Morayo's cutout silhouette), interactive UI controls, and ambient studio lighting sit on distinct Z-planes so navigation literally emerges from the host's world.
2. **Photography Leads, Glass Frames:** Full-bleed broadcast photography anchors every view. Forms live inside warm, dark frosted glass (`backdrop-filter: blur`) with directional gradient scrims that protect Morayo's face and guarantee WCAG AA text legibility.
3. **Resilient on Slow Connections:** Live TV viewers scan QR codes on real mobile networks. Heavy PNGs are optimized to WebP (~80% smaller), the hero image preloads in `<head>`, and the opening logo splash gracefully adapts to slow connections instead of showing broken layouts.
4. **Zero-Friction Participation:** No login, 1-tap anonymous polling, thumb-friendly `>= 44px` tap targets, and a 15-second skippable first-time tour powered by `localStorage`.

---

## 2. Color System — Warm Editorial Dark Studio

Colors are sampled directly from *The Morayo Show* studio photography (velvet mustard chair, Benin coral beads, walnut wood paneling, brass lamps, and metallic ruby blazer).

| Token | Hex | Role |
| :--- | :--- | :--- |
| `--color-studio-bg` | `#110E0D` | Primary page canvas (warm obsidian / deep espresso) |
| `--color-studio-elevated` | `#1B1614` | Elevated studio surfaces & fallback card backgrounds |
| `--color-studio-glass` | `rgba(22, 17, 15, 0.72)` | Frosted glass panels over photography (`blur(20px)`) |
| `--color-studio-glass-strong` | `rgba(17, 14, 13, 0.86)` | High-contrast form cards & onboarding modal |
| `--color-studio-border` | `rgba(247, 241, 232, 0.13)` | Subtle hairline borders on glass surfaces |
| `--color-studio-border-hover` | `rgba(227, 169, 59, 0.45)` | Hover/focus border highlight |
| `--color-ink-primary` | `#F7F1E8` | Warm ivory primary text (contrast `> 14:1` on obsidian) |
| `--color-ink-secondary` | `#C7BCB0` | Muted warm stone body & helper copy |
| `--color-ink-muted` | `#8F847A` | Subtle captions, character counters, inactive states |
| `--color-gold` | `#E3A93B` | Primary brand accent (velvet mustard chair & brass lamps) |
| `--color-gold-hover` | `#F0BC56` | Hover state for primary gold CTAs |
| `--color-coral` | `#E04E36` | Live broadcast & `/live-show` accent (Benin coral beads) |
| `--color-rose` | `#C92466` | Contextual accent for *Show Topic Request* panel (magenta blazer) |
| `--color-live-green` | `#22C55E` | SSE connected indicator dot |
| `--color-danger` | `#F87171` | Validation & network error feedback |

> **Anti-Patterns Explicitly Avoided:** No purple-on-dark gradients, no neon glowing borders, no CSS gradient text fills on headlines, no grid/particle backgrounds, no over-nested cards.

---

## 3. Typography

Loaded via Google Fonts in `client/index.html` with `display=swap`:

* **Display / Editorial Headings (`--font-display`):** `Playfair Display` (Weights `600`, `700`, Italic `600`)
  * Used for hero title, page headings, and accordion panel titles.
  * Tight tracking (`-0.02em`), line-height `1.1–1.18`.
* **UI / Body / Forms (`--font-sans`):** `Plus Jakarta Sans` (Weights `400`, `500`, `600`, `700`, `800`)
  * Used for nav buttons, poll options, form labels, inputs, badges, and onboarding copy.
  * Poll vote counts and percentages always use `font-variant-numeric: tabular-nums`.

### Type Scale
| Element | Mobile (`<640px` / `< sm`) | Desktop (`>=640px` / `sm+`) | Font |
| :--- | :--- | :--- | :--- |
| Hero Display Title | `1.9rem` (`30px`) | `1.95rem–3.3rem` (`31–53px`) | Playfair Display 700 |
| Section Heading (`Live Polls`, Page `<h1>`) | `1.65rem` (`26px`) | `2.25rem` (`36px`) | Playfair Display 700 |
| Hero Nav Button Label | `0.95rem` (`15px`) | `1rem` (`16px`) | Plus Jakarta Sans 700 |
| Body / Form Input | `0.9375rem` (`15px`) | `0.9375rem` (`15px`) | Plus Jakarta Sans 400/500 |
| Eyebrow / Micro-label | `0.7rem` (`11px`, `+0.14em` tracking, uppercase) | `0.75rem` (`12px`) | Plus Jakarta Sans 700 |

---

## 4. Photography & Asset Pipeline

All source images are optimized and stored in `client/public/images/` so Vite serves them cleanly with immutable URLs and `<link rel="preload">` support.

| Target File | Source | Treatment & Framing | Target Budget |
| :--- | :--- | :--- | :--- |
| `tms-logo.png` | `TMS-logo.png` (`349×182`) | Keep original transparent PNG; render crisp ivory/white on dark surfaces via CSS `brightness-0 invert`. | `21.5 KB` |
| `morayo-hero-cutout.webp` | `frontLayout.png` (`665×886`) | **Background removed:** Isolate Morayo & her mustard-gold velvet armchair cleanly (removing the seasonal Christmas tree & side table) into a transparent WebP cutout so Button 1 physically tucks behind her silhouette year-round. | `<= 180 KB` |
| `live-show-bg.webp` | `liveShow.png` (`1080×1440`) | Lossy WebP (`q=82`, max width `1200px`). Mobile: `object-top` so coral crown & face stay clear above the scrim. Desktop: left-weighted editorial frame. | `<= 200 KB` |
| `browns-couch-bg.webp` | `brownsCouch.jpg` (`1280×720`) | Lossy WebP (`q=82`). `object-center` so both hosts on the cream couch remain framed inside the active accordion panel. | `<= 130 KB` |
| `topic-request-bg.webp` | `showTopicRequest.png` (`1500×2000`) | Lossy WebP (`q=82`, max width `1200px`). `object-[50%_18%]` so Morayo's face and structured magenta blazer remain focal. | `<= 200 KB` |

---

## 5. Page-by-Page Architecture & Spatial Layout

### 5.1 Opening Logo Splash Screen (`SplashScreen`)
* **Canvas:** Full-viewport fixed overlay (`z-50`, `#110E0D`) with a subtle warm studio radial spotlight (`rgba(227, 169, 59, 0.14)`).
* **Logo:** `tms-logo.png` rendered in crisp warm white (`filter: brightness(0) invert(1)`), centered, `w-44 sm:w-56`.
* **State Machine:**
  1. `HOLD` (`0 → 1000ms`): Logo fades & scales subtly into view (`0.92 → 1.0`).
  2. `LOADING_BREATHE` (only if `!(heroImageReady && pollsSettled)` after `1000ms`): Smooth continuous breathing loop (`scale(0.95) ↔ scale(1.06)`, `1.6s ease-in-out infinite`) with a quiet `"Connecting to studio…"` micro-caption after `2.5s`.
  3. `SAFETY_RELEASE` (`5500ms` max): Forces transition even if the network stalls completely so viewers are never stuck.
  4. `ZOOM_TRANSITION` (`650ms cubic-bezier(0.22, 1, 0.36, 1)`): Logo zooms cleanly (`scale(1) → scale(6.5)`) while cross-fading `opacity: 1 → 0`, revealing the underlying Hero (`scale(1.04) → scale(1)`).
  5. `DONE`: Unmounts overlay, writes `sessionStorage['joy_tribe_splash_seen'] = '1'`, and triggers the staggered entrance of the 3 hero nav buttons.
* **Reduced Motion:** Replaces zoom with a clean `350ms` opacity cross-fade.

---

### 5.2 Home Page (`/`) — Depth Hero + Live Polls

#### Section A: Full-Viewport Depth Hero (`min-h-dvh`)
Inspired directly by `layout_picture.jpg`, built with **3 physical Z-layers**:

```text
Z-0  (Background):  Deep espresso studio canvas (#110E0D) + warm amber radial key light
                    + subtle film grain + subtle "THE MORAYO SHOW" watermark texture
Z-10 (Midground):   3 diagonally staggered interactive Nav Buttons emerging from
                    behind Morayo's right shoulder/arm:
                      1. [ Live Polls ]   (partially tucked behind Morayo's shoulder, live count badge)
                      2. [ Live Show ]    (stepped down & right)
                      3. [ Brown's Couch ](stepped further down & right)
Z-20 (Foreground):  morayo-hero-cutout.webp (pointer-events-none, drop-shadow)
                    positioned so Morayo's shoulder/arm overlaps the left edge of Button 1!
Z-30 (Chrome):      Minimal top header (TMS logo top-left, Live SSE dot + ? Tour button top-right)
```

* **Entrance Choreography:** Right after the splash ends, Buttons 1, 2, and 3 slide out from behind Morayo (`translateX(-56px) opacity-0 → translateX(0) opacity-100`) with `110ms` stagger and spring easing (`cubic-bezier(0.16, 1, 0.3, 1)`).
* **Interactive Depth:**
  * Desktop pointer movement applies subtle inverse parallax (`±8px` on Morayo cutout, `±3px` on buttons) via lightweight `requestAnimationFrame` / CSS custom properties.
  * Hovering Button 1 gently slides it further out (`translateX(+8px)`) from behind her shoulder with a warm gold accent bar.
* **Responsive Behavior (Single DOM Tree via CSS Grid + `sm:contents` so Onboarding Tour IDs stay unique):**
  * **Desktop (`sm+` / `>= 640px`):** Balanced **2-column split hero** (`min-h-dvh`)—Morayo's cutout scales prominently (`h-[78dvh]` to `h-[86dvh]`) to anchor the entire left column, while the right column vertically centers a left-aligned headline, subcopy, and all three compact navigation cards (`Live Polls`, `Live Show`, `Request A Topic`) stacked cleanly with zero overlap so every button fits above the fold (even on 720px-tall laptops or half-screen desktop windows). Desktop omits the `"JOY TRIBE"` eyebrow.
  * **Mobile (`< 640px` / `< sm`):** Intro copy (`JOY TRIBE` eyebrow, headline, subcopy) sits cleanly at top, while Morayo's cutout (`w-[212px]`, soft bottom fade mask) and the 3 staggered depth buttons sit **vertically centered** in the open canvas between the subcopy and the Liquid Glass bottom dock—preserving the shoulder depth tuck on Button 1 while keeping every label (`Live Polls`, `Live Show`, `Request A Topic`) 100% legible.
* **Actions:**
  * **Live Polls:** Smooth-scrolls (`scrollIntoView({ behavior: 'smooth' })`) to `#live-polls` directly below the hero. Displays live active poll count badge when `polls.length > 0`.
  * **Live Show:** Navigates to `/live-show`.
  * **Request A Topic:** Navigates to `/browns-couch`.

#### Section B: Live Polls (`#live-polls`)
* Anchored directly below the `min-h-dvh` hero on `#110E0D` with a soft warm transition gradient.
* Sticky compact `ViewerHeader` activates once the user scrolls past the hero (`sm+`), giving instant 1-tap jumps to `Live Show`, `Request A Topic`, or `Live Polls`.
* Poll cards use frosted studio glass (`--color-studio-glass-strong`), warm gold option hover states, smooth animated gold percentage bars (`duration-500 ease-out`), and high-contrast `"Your vote"` pill.

---

### 5.3 Live Show Page (`/live-show`)
* **Background:** Full-viewport fixed `live-show-bg.webp` (Morayo in royal coral Benin beads) placed outside `RubberBandContainer` so edge pulls never expose black gaps.
* **Live vs. Off-Air Gating (`useYouTubeLiveStatus`):**
  * **Off-Air (`isLive === false`):** Hides both the left editorial side copy and the submission form, centering a studio glass card over Morayo's backdrop with display headline *"We're not live right now."* and sub-copy *"When The Morayo Show is live, you can send the guest a question, give a hot take, or send a shoutout and we'd see it."*
  * **On-Air (`isLive === true`):** Shows the editorial left caption (desktop `lg+`) and the frosted glass `LiveShowTab` form card (`max-w-xl`), with Benin Coral (`#E04E36`) active type pills, `Stay Anonymous` switch, and text-only submit CTA with green outward pulse.
* **Live Polls Eyebrow (`ViewerPage`):** Displays `"ON AIR RIGHT NOW"` only when live on YouTube; omits `"WE'RE NOT LIVE RIGHT NOW"` when off-air.

---

### 5.4 Request A Topic (`/browns-couch`) — Brown's Couch & Show Topic Request
A dual-panel interactive **Image Accordion** on desktop (`sm+`) and an inline button-originated flow on mobile (`< sm`), where both sub-options share `TopicsTab` while transforming the studio environment behind them.

#### Desktop (`sm+` / `>= 640px`) — Vivid Horizontal Image Accordion
* Full-height (`min-h-[calc(100dvh-64px)]`) flex container with two panels (`transition-[flex-grow] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]`):
  * **Active Panel (`flex-[5.5]`):** Vivid background photo (`brightness-[0.86]`, matching mobile visibility with a soft `0.34 → 0.20 → 0.46` obsidian veil) + a **cleanly centered** frosted glass form card (`max-w-xl`) with no redundant top eyebrows or switch buttons.
  * **Collapsed Panel (`flex-[0.9]` / `min-w-[78px] max-w-[104px] md:min-w-[96px] md:max-w-[148px]`):** Bright, inviting preview slice (`brightness-[0.68]`), vertical editorial title (`Brown's Couch Story` or `Show Topic Request`), and text-only `Open` pill. Clicking anywhere on the collapsed rail smoothly eases it open while sliding the previous panel to the opposite side.

#### Mobile (`< 640px` / `< sm`) — Inline Button-Originated Form Flow (No Accordion)
* On mobile, the image accordion is removed completely in favor of a calm, seamless page flow (nav label: **`Request A Topic`**):
  * **Background Photography:** Fixed full-viewport backdrop (`fixed inset-0`) outside `RubberBandContainer` so edge pulls never expose black space. Shows lightly darkened `browns-couch-bg.webp` initially (`brightness-[0.82]` + soft `rgba(17,14,13,0.38/0.22/0.5)` veil), cross-fading smoothly (`500ms`) to `topic-request-bg.webp` when **Show Topic Request** is opened—and **keeping** `topic-request-bg.webp` on screen behind the idle prompt when Show Topic Request is minimized.
  * **Top Side-by-Side Controls:** Two clean text-only buttons sit side by side at the top (`Brown's Couch` on the left, `Show Topic Request` on the right — zero arrow icons).
  * **Default Idle State (No Form Open):** Directly below the buttons sits the page statement:
    * Heading: *"You can let us know what topics you'd like us to discuss"*
    * Sub-copy (`<p>`): *"Click the Brown's couch or Show Topic button"*
  * **Sequential Shrink-Then-Expand Micro-Animation:**
    * Tapping a button grows its form smoothly out from that button's horizontal anchor (`transform-origin: top left` for Brown's Couch, `top right` for Show Topic Request, `360ms`) inline in the page flow.
    * Tapping the active button again shrinks the form smoothly back into the button and restores the default statement.
    * Tapping the other button while one form is open **first eases the open form back into its origin button**, then expands the newly chosen form out from the other button (`360ms`).

#### Contextual Form Harmony
* **Brown's Couch Story (`type = "browns_couch"`):** Warm gold/amber accent (`#E3A93B`), `Stay Anonymous` defaults **ON** for privacy.
* **Show Topic Request (`type = "topic_idea"`):** Rich ruby-rose accent (`#C92466`) harmonized with Morayo's magenta blazer, `Stay Anonymous` remains toggleable (defaults **OFF** so viewers can get credited if they want, or toggle ON anytime).

---

### 5.5 First-Time Visitor Guided Tour (`OnboardingTour`)
* **First-Time Detection (Zero Login):**
  * Checks `localStorage.getItem('joy_tribe_tour_v1')`.
  * Absent → eligible to auto-launch once `splashDone && heroButtonsEntered` (+ `400ms` breather).
  * Completing or clicking `Skip` writes `'completed'` or `'dismissed'` to `localStorage` so returning viewers aren't interrupted on future episodes.
  * Replayable anytime via the `?` icon in `ViewerHeader`.
* **Visual Mechanics:**
  * Dark translucent backdrop (`rgba(10, 8, 7, 0.72)`) with a crisp rounded highlight ring around the spotlighted Hero nav button (`getBoundingClientRect()` tracked on resize/scroll).
  * Compact floating card (`max-w-[320px]`, warm dark glass, gold progress dots `1–4`, `Skip`, `Back`, `Next` / `Let's Join In`).
* **4 Concise Steps (15-second live-TV cadence):**
  1. **Welcome to Joy Tribe:** *"You're connected live to The Morayo Show studio. Here's a quick 15-second look at how to join in."*
  2. **Spotlight → `Live Polls` button:** *"Vote in live studio polls with one tap and watch audience results update in real time. Tap here to jump straight to today's polls."*
  3. **Spotlight → `Live Show` button:** *"Have a question for today's guest, a birthday shoutout, or a bold hot take? Send it straight to the producer desk."*
  4. **Spotlight → `Brown's Couch` button:** *"Share a confidential story for Brown's Couch or pitch a topic you want Morayo to unpack on an upcoming episode."*

---

## 6. Accessibility, Motion & Performance Checklist
* **Contrast:** All primary text on frosted glass cards meets WCAG AA (`>= 4.5:1`).
* **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` disables breathing scale loops, zoom transitions, parallax, and spring slides in favor of instant/opacity fades.
* **Keyboard & Screen Readers:** Tour modal traps focus cleanly and closes on `Escape`; accordion rails are real `<button>` elements with `aria-expanded`; all interactive controls have unique IDs and `>= 44×44px` tap targets.
* **Mobile Data Budget:** Total viewer initial hero payload (`tms-logo.png` + `morayo-hero-cutout.webp`) targeted under `220 KB` (down from `1.17 MB`).

---

## 7. Producer & Admin Studio Dashboard (`/admin/*`)

The Producer Dashboard extends the exact same **Warm Editorial Dark Studio** design system (`#110E0D` obsidian canvas, `#1B1614` elevated studio cards, `#F7F1E8` ivory ink, `#E3A93B` gold, `#E04E36` coral, `#C92466` rose, and `#22C55E` live emerald) into a spacious, multi-page broadcast control room—eliminating the cramped 3-column squeeze of the original V1 screen.

### 7.1 Persistent Admin Shell (`AdminLayout`)
Every authenticated admin route shares one persistent top studio navigation bar (`sm+`) and one live SSE connection (`AdminDeskProvider`):
* **Brand Mark:** `tms-logo.png` (inverted ivory) linking directly to `/admin/live`.
* **Primary Nav Links (`sm+`):**
  * **Dashboard** (`/admin/live`) — always 1 click away from any admin page.
  * **Incoming Queue** (`/admin/queue`) — displays a live badge count of `pending` submissions awaiting approval.
  * **Polls** (`/admin/polls`) — displays a live emerald badge of active polls.
  * **Change Password** (`/admin/password`) — strictly available only after authentication (removed from `/admin/login`; also reachable on mobile `< sm` via a compact header lock icon button).
* **Right Utilities:** Quiet amber `Reconnecting…` badge shown **only** when the live stream disconnects (hidden when healthy), `Viewer View` (text-only, zero arrows), and `Log Out`.

### 7.2 Central Dashboard (`/admin/live`)
* **Top Section — Interactive Studio Charts (2-column responsive grid, pure color fills with zero colored glows and symmetrical `{N} total` badges):**
  1. **Polls Donut Chart (`PollsDonutChart`):** Custom accessible SVG donut comparing **Live** (`#22C55E`) vs. **Not Live** (`#655A52`) poll counts with total polls centered inside the ring. Clicking the chart or a status card opens `/admin/polls` (pre-selecting `Live` or `Not Live`).
  2. **Topics & Stories Bar Chart (`TopicsBarChart`):** Custom accessible SVG vertical bar chart comparing strictly **approved** **Brown's Couch** (`#E3A93B`) vs. **Show Topic Requests** (`#C92466`) submission counts (pending submissions count only in the Incoming Queue alert/badge until approved). Clicking either bar navigates straight to `/admin/topics?type=browns_couch` or `/admin/topics?type=topic_idea`.
* **Bottom Section — Live Show Messages (Replaces J's Reader Panel):**
  * Clean horizontal category sub-navs: **Guest Question**, **Shoutout / Birthday**, and **Hot Take**, each with live item count badges.
  * Defaults to **Ready to Read** (`approved` messages promoted from Incoming Queue, with newly-approved highlight pulse and 1-click **✓ Mark as Read** button), plus a clean toggle to review **Read History** (`read`) where each card includes a **Delete** button (`DELETE /api/admin/submissions/:id`) so read messages don't accumulate.

### 7.3 Dedicated Polls Manager (`/admin/polls`)
* **Header & Link-Style Creation Trigger:** Features two clear sub-navs (**Live** and **Not Live** with counts) alongside an inline link-styled `"Create new poll"` span (`role="button"`, warm gold underline on hover, intentionally light—not a heavy button).
* **Spacious Poll Cards (2-column grid on desktop):** Each card displays status pill, question, real-time vote progress bars, primary **Go Live / Close Poll** action, and a clearly separated **Delete** control with inline 2-step confirmation (`Delete` → `Confirm` / `Cancel`) to prevent accidental mid-broadcast deletion.
* **Centered Create Poll Modal (`CreatePollModal`):**
  * Opens centered over a dimmed studio backdrop (`bg-black/65 backdrop-blur-xs`).
  * Collects Poll Question (`max 160 chars`) and 2–4 unique options (`max 80 chars`).
  * **Success Confirmation State:** Plays a crisp animated green SVG checkmark (`stroke-dashoffset` draw-in animation) directly above:
    > *"Poll created but not made live. Please go to the Not Live section to activate the poll."*
  * Provides clean text-only **"Go to Not Live"** and **"Close"** buttons.

### 7.4 Filtered Topics & Stories View (`/admin/topics`)
* Driven by clicking either bar on the Dashboard Bar Chart (`?type=browns_couch` or `?type=topic_idea`) or via the `Topics` tab in the mobile bottom dock, strictly scoped to **approved** submissions for that chosen type (with a top switcher and clean arrowless `Back to Dashboard` link).
* Displays category sub-navs (`All`, `Marriage`, `Culture`, `Parenting`, `Career`, `Other`) with per-category counts and clean quote cards showing category badge, timestamp, sender/location, and a **Remove** button (no `pending`/`approved`/`read` status pills and no `Mark Read` button).

### 7.5 Incoming Queue (`/admin/queue`) & Authenticated Security (`/admin/password`)
* **Incoming Queue (`/admin/queue`):** Full-width real-time moderation workspace for `pending` viewer submissions with quick filter pills (`All`, `Live Show`, `Stories & Topics`). Live Show entries provide **Approve**, **Mark Read**, and **Reject**; Brown's Couch & Show Topic Requests provide strictly **Approve** and **Reject**.
* **Change Password (`/admin/password`) & Sign-In (`/admin/login`):** `/admin/login` only authenticates admins; `/admin/password` sits behind `RequireAdminAuth` and JWT-protected `POST /api/admin/change-password` (which rotates `tokenVersion` to immediately revoke prior JWTs and closes open admin SSE sessions).
* **Pointer Cursors Everywhere:** Global `@layer base` rules in `client/src/index.css` enforce `cursor: pointer` on every interactive control (`button`, `a[href]`, `[role="button"]`, `[role="switch"]`, `select`, `summary`) and `cursor: not-allowed` when disabled across both Viewer and Admin views.

---

## 8. Tactile Micro-Interactions, Liquid Glass Dock & Surface Rules

### 8.1 Zero Button & Chart Glows — Pure Color Confidence
* **Strict Rule:** Interactive buttons and studio charts must **never** carry colored drop-shadow glows (e.g., no `shadow-[0_12px_30px_rgba(227,169,59,...)]` or colored SVG halos). Controls rely strictly on clean solid fills, deliberate hover shifts, crisp typography, and subtle borders.

### 8.2 In-Button Submission Confirmation + Green Outward Pulse
* Viewer submission forms (`LiveShowTab`, `TopicsTab`) must **not** render a separate bordered confirmation banner above the submit button.
* Upon successful `POST /api/submissions`:
  1. The submit button itself transitions cleanly to solid emerald green (`#16A34A`) with crisp white text and a blurred-in checkmark icon (`CrossFadeIcon`).
  2. The button displays the contextual confirmation copy inside itself:
     * **Show Topic Request:** `"Thank you! Our producers review every suggestion."`
     * **Brown's Couch Story:** `"Thank you for sharing!"`
     * **Live Show:** `"Sent to the studio! Watch out for it on air."`
  3. An outward expanding confirmation ring (`@keyframes submit-success-pulse`) radiates cleanly from the button edges and fades out (transient confirmation feedback, never a permanent glow).
  4. After `~2.8s` (or immediately if the user starts typing a new entry), the button transitions smoothly back to its normal color and default CTA label.
  5. Screen readers still receive confirmation via a visually hidden `aria-live="polite"` status node.

### 8.3 Blurred Icon Cross-Fade Standard (`CrossFadeIcon`)
* **Permanent Rule for All Current & Future Icons:** Whenever a user interaction changes an icon or glyph (active ↔ inactive bottom nav icon, submit ↔ checkmark, open ↔ close indicator, or any icon added in the future), it must **never** swap instantaneously.
* All icon swaps use `<CrossFadeIcon>` (`240ms cubic-bezier(0.22, 1, 0.36, 1)`):
  * Outgoing icon fades out while blurring slightly (`opacity: 1 → 0`, `filter: blur(0px) → blur(4px)`, `scale(1) → scale(0.86)`).
  * Incoming icon fades in simultaneously while sharpening (`opacity: 0 → 1`, `filter: blur(4px) → blur(0px)`, `scale(0.86) → scale(1)`).
  * Under `prefers-reduced-motion: reduce`, falls back to a crisp opacity fade with zero blur/scale motion.

### 8.4 Universal Rubber-Band Edge Overscroll (Viewer & Admin)
* Both public Viewer pages and Producer Admin pages implement tactile **rubber-band overscroll physics** (`RubberBandContainer`) when scrolling past the top or bottom boundary on touch devices and desktop wheel/trackpads:
  * Exponential resistance curve (`maxPull = 68px`, dampened cleanly via direct GPU `translate3d(0, offset, 0)` with zero React re-renders).
  * Smooth spring snap-back (`460ms cubic-bezier(0.22, 1, 0.36, 1)`) on release.
  * Fixed overlays (`SplashScreen`, `LiquidGlassBottomNav`, `OnboardingTour`, `CreatePollModal`) live **outside** the rubber-banded transform container so `position: fixed` anchoring never shifts.

### 8.5 Apple Liquid Glass Draggable Bottom Menu (Mobile `< sm`)
* On mobile viewports (`< 640px`), the top navigation bar is removed across **both Viewer and Admin** views and replaced by a persistent floating **Apple Liquid Glass** bottom dock (`LiquidGlassBottomNav`) mounted inside shared layouts (`ViewerLayout` and `AdminLayout`) so the lens bubble stays mounted across route transitions and **glides smoothly on taps as well as drags**:
  * **Viewer Tabs (3 stops):** `Live Polls` (Home `/` / scrolls smoothly to `#live-polls`), `Live Show` (`/live-show`), `Request A Topic` (`/browns-couch`).
  * **Admin Tabs (4 stops):** `Dashboard` (`/admin/live`), `Queue` (`/admin/queue`, with live badge), `Polls` (`/admin/polls`, with live count badge), `Topics` (`/admin/topics`). Password rotation remains 1-tap reachable via the compact lock button in the mobile Admin header.
* **Surface & Legibility:** Frosted translucent capsule with crisp light ivory/white text (`#F7F1E8` / `#FFFFFF`) for high contrast against dark studio backdrops.
* **Tap + Drag Physics & Optical Text Refraction:**
  * Tapping any nav item glides the active Liquid Glass lens bubble smoothly across the bar to that slot (`cubic-bezier(0.22, 1, 0.36, 1)`).
  * Pressing and **dragging** horizontally smoothly slides the glass bubble with the user's finger/cursor (with subtle lens stretch while dragging and edge clamping), snapping to the nearest nav item and navigating upon release.
  * **Optical Refraction Layer:** Inside the moving glass bubble sits a synchronized, `overflow-hidden` mirror track counter-translated by `-bubbleX` that renders pure bright `#FFFFFF` labels and icons scaled slightly (`scale(1.06)`) so the exact portion of text inside the curved glass bubble magnifies, brightens, and refracts cleanly.

### 8.6 Friendly Network Error & Retry States (Viewer & Admin)
* Raw browser exceptions (such as `TypeError: Failed to fetch`) must never surface directly to viewers or producers.
* **Viewer & Admin Connection / Initial Load Failures:** `"We couldn't connect to the studio right now. Check your internet connection"` + **Try Again / Retry** button.
* **Vote Submission Network Failure (polls already loaded):** `"Your vote didn't go through. Check your internet connection and tap to retry"` + **Retry** button that directly retries the exact failed vote option.
* **Form & Admin Action Network Failures (Live Show, Brown's Couch, Topic Request, Poll Create/Toggle/Delete, Moderation, Password Change):** `"That didn't go through. Check your internet connection and retry"` + clear retry action.



