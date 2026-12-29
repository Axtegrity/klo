# Changelog — KLO App (keithlodom.ai)

All notable changes to the KLO platform. Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

---

## [Unreleased]

### Security: image-size 1.2.1 -> 2.0.3, major version (2026-12-28)
- image-size 1.2.1 -> 2.0.3 through an overrides pin (clears 2 high advisories, GHSA-5p2g-fcmc-qvqq and GHSA-w3rx-r6r6-pgpr). It is installed only because pptxgenjs lists it; pptxgenjs does not load it at run time. Slide export was probed with an image on the new version.

### Security: dependency upgrades (2026-12-28)
- Small-step upgrades for packages that ship in the live site: @sentry/nextjs 10.47.0 -> 10.78.3, mammoth 1.12.3, zod 4.6.6, and inner packages @fastify/busboy, @grpc/grpc-js, @xmldom/xmldom, brace-expansion, browserslist (new `overrides` pin 4.28.7), cross-spawn, es-toolkit, fast-uri, nanoid, postcss, source-map-js, ws. Clears 42 of the 57 critical or high findings in the live site. Left out: next-auth 4.24.15 (it would make the NEXTAUTH_URL setting win over the address a visitor is on, and that setting names klo-app.vercel.app, so sign in would land on the wrong address; the setting has to change first), image-size, unzipper, websocket-driver (major version changes) and Capacitor (needs a native app build).

### Added
- **Survey intro hero, edge to edge** — the "State of AI in the Black Church" survey page now opens with a full-width night-scene hero (church with glowing cross, congregation, network lines, flowing waves) drawn in code so it fills any screen without stretching and fades into the page. The headline and the line "Your voice matters..." are live text over it; the button now reads "Take the Survey" for this survey (others keep "Begin Survey"). The old boxed graphic on this page is replaced; the PNG files stay for email and link previews.
- **Survey page hero graphic** — the intro screen of "The State of AI in the Black Church" now shows the campaign graphic where the clipboard icon was. Other surveys keep the icon.
- **Survey link preview graphic — "The State of AI in the Black Church"** — the survey link now shows the campaign graphic (1200x630 preview image) when texted, pasted into social posts or placed in an email. The full graphic is also hosted at `/survey/ai-black-church-graphic.png` so email blasts can use it as a clickable image.

### Security
- **Security patch — Next.js updated 16.4.6 to 16.5.2** — picks up the fixes for the Next.js advisories published December 15, 2026. Only the `next` package changed.
- **Security patch — Next.js updated 16.3.8 to 16.4.2** — closes GHSA-2464-fhr4-w9xw (critical RCE, Image Optimization API with SVG files), GHSA-673q-mjm6-r5xr (critical RCE, `use cache` functions returning typed arrays) and GHSA-p3m5-59mp-jv5r (high DoS, App Router server actions); 16.4.1 is the first fixed release and 16.4.2 is a bug-fix backport on top. Only the `next` package changed. No `use cache` and no server actions found in `src`; `next/image` is used and `dangerouslyAllowSVG` is not set. Not deployed.
- **Security patch — Next.js updated 16.3.3 to 16.3.8** — closes the Image Optimization server-side request forgery (CVE-2026-94483) plus five medium/low framework advisories fixed in 16.3.8 (CVE-2026-94485, -94544, -94543, -94484 and a dev-server information disclosure) and includes the 16.3.6 `next/og` remote-code-execution fix. Only the `next` package changed; image configuration is unchanged (the wildcard `images.remotePatterns` hosts should be narrowed in a follow-up).
- **Security patch — Next.js updated to 16.3.3 to close critical AVIF image-processing RCE (GHSA-2xp9-vwfh-vxw4)** — the app was on next@16.2.11 with AVIF images explicitly enabled, exposing an unauthenticated remote code execution vulnerability in the built-in Image Optimization API; upgraded to the patched release.

### Security: build and test only packages (2026-12-28)
- handlebars 4.7.9 -> 4.7.10 and vite 8.0.16 -> 8.1.7 (overrides pins; vite brings rolldown 1.1.8), js-yaml 4.1.1 -> 4.3.2. Build and test only. Left for their own pull requests: tar, sharp and domutils (major version changes).

### Security: websocket-driver 0.7.5 -> 0.8.3, major version (2026-12-28)
- websocket-driver 0.7.5 -> 0.8.3 through an overrides pin, with websocket-extensions 0.1.4 -> 0.3.0 (clears 1 critical and 7 high advisories). It is installed through firebase-admin's database client (faye-websocket), which this app does not use; the app uses firebase-admin for push messages only.

## [2026-09-10] — Content Automation Reputable-Source Fix

### Fixed
- **Weekly content automation cron restored — was producing zero drafts since 7/25** — the Trusted Sources allowlist feature (PR #231, 7/26) restricted web research to admin-curated domains, but the sourcing quality check was still comparing results against the old hardcoded list from before Trusted Sources existed, so it discarded almost every trusted-source result as "non-reputable." That starved each lane of the sources it needs to generate a draft and caused the retries/timeouts (`504`, "Runtime Timeout Error: Task timed out after 300 seconds") seen in production. The quality check now judges reputability against the same active Trusted Sources list the search itself is restricted to, falling back to the original hardcoded list only when no trusted sources are configured.

## [July 24, 2026] — Native iOS/Android Push Notifications

### Added
- **Security patch — Next.js updated to close 5 known vulnerabilities** (PR #220) — updated the app's core framework to fix five security issues disclosed by Next.js on July 22, including ones that could have let an attacker bypass access rules or trick the server into contacting an address it shouldn't.
- **Android push notifications now actually send** (PR #221) — the app was recording device sign-ups for push notifications but never actually sending anything through them. It now sends real notifications to Android devices.
- **iOS push notifications no longer fail and wipe out valid device registrations** (PR #222) — iOS phones use a different notification format than Android. Sending iOS notifications through the Android system was failing, and the failure was incorrectly treated as a sign the device registration was dead, deleting it. iOS notifications are now safely skipped (not deleted) until proper iOS-specific delivery is built.
- **Vault reorganized into "Featured" and "Library" sections** (PR #223) — the top of the Vault page now always shows the 6 newest resources; a full searchable, page-by-page library sits below it.
- **Added a section label above Featured Vault content** (PR #224) — a small heading now visually separates "Featured" from "Library" so the two read as distinct sections.

## [July 25, 2026] — Content Automation Pipeline

### Added
- **New Content Automation admin tool** (PR #225) — Keith's team can now review AI-generated article drafts before anything goes live. A weekly automated job searches the web and writes draft articles across configurable topics; nothing publishes without a human clicking Publish.
- **Direction notes, reference file upload, and source visibility added to draft generation** (PR #226) — admins can now type guidance to steer what a draft focuses on, attach a reference document for that run, and see exactly which sources a generated draft cited. A draft that can't find enough credible sources is flagged instead of being generated with weak sourcing.
- **Fixed a timeout that could cut off on-demand article generation** (PR #227) — the "Generate Drafts" button now gets a full 5 minutes to finish its research-and-write process instead of timing out early.
- **Fixed the same timeout for the weekly automated run** (PR #228) — same fix as above, applied to the scheduled Monday job.
- **Full-article preview added to the draft review screen** (PR #229) — admins can now read a complete draft, not just a short preview, before deciding to publish or discard it, and can publish/discard directly from that view.
- **Scheduled publishing for drafts** (PR #230) — admins can now pick a future date and time for a draft to go live automatically instead of publishing it by hand. A background check runs every hour and publishes anything whose scheduled time has passed.

## [July 26, 2026] — Trusted Sources, Homepage Automation, RAG

### Added
- **Trusted Sources allowlist for research** (PR #231) — admins can now restrict the AI's web research to a vetted list of sources (seeded with 13 to start, covering AI & Ethics and Church & Tech topics). When at least one source is turned on, drafts are researched only from that approved list; with none turned on, research works exactly as before.
- **Improved the look of the draft preview button** (PR #232) — a small visual polish, no behavior change.
- **Homepage "Featured Insight" now updates automatically** (PR #233) — this section used to require a manual admin update. It now always shows the most recently published Vault article on its own.
- **"AI Tool of the Week" automation added** (PR #234) — the weekly automated job now also searches for a relevant AI tool to feature and lands the suggestion in a new review queue. Publishing a suggestion updates the homepage immediately; discarding removes it from the queue.
- **Fixed a security gap in the Tool of the Week link handling** (PR #235) — a web-search-sourced link could have reached the homepage without confirming it was a normal, safe web address, which could have let an unsafe link get published. Links are now checked at every step — when saved, when published, and when displayed — and rejected if they aren't a standard http/https address.
- **Homepage content now archives instead of being overwritten** (PR #236) — publishing a new "Tool of the Week" or a new "Latest Intelligence Brief" now automatically saves the outgoing one into the Vault as a browsable article, so past picks and briefs aren't lost.
- **Reminder banner for a stale Intelligence Brief** (PR #237) — the admin dashboard now shows a reminder when the Latest Intelligence Brief hasn't been updated in 30+ days.
- **On-demand button to generate a new Tool of the Week suggestion** (PR #238) — admins no longer have to wait for the weekly automated run; they can trigger a new suggestion immediately.
- **Fixed a bug that discarded good tool suggestions over a minor length overage** (PR #239) — a suggestion was being thrown out entirely if one field ran slightly over its length limit, even when the suggestion itself was good. It's now trimmed to fit instead of thrown out.
- **RAG knowledge base added for smarter content generation** (PR #240) — a new capability that lets new draft and tool-suggestion generation look up Keith's existing published content and build on it, instead of repeating it, whenever a genuinely similar topic already exists. **Status: code merged to `main` on 2026-08-02, but not yet functional in production.** It depends on two things still outstanding as of this update: (1) an API key that has not yet been added to the app's hosting environment, and (2) a database change that failed to apply because of a technical bug in its setup script (fix pending). Until both are resolved this feature has zero effect — existing publishing and draft generation continue to work exactly as before. Includes admin training documentation for the new "Backfill Embeddings" button.
- **Training documentation for the Intelligence Brief staleness reminder** (PR #241, merged 2026-07-28) — the Overview Dashboard training section now explains the reminder banner added in PR #237.
- **Fixed the database setup bug blocking RAG knowledge base (PR #240)** — the setup script assumed a database extension lived in a location it doesn't on this server; corrected to the actual location. Dev-tooling fix only, no user-facing change; the RAG feature still needs the outstanding API key added before it goes live.

## [August 7, 2026] — Intelligence Brief Generation

### Added
- **"Latest Intelligence Brief" automation added** — the weekly automated job now also researches the most current AI/technology topic for faith leaders and executives and writes a full 600-900 word draft article in Keith's voice, landing it in a new "Intelligence Brief" review queue alongside the existing Draft Review Queue, Topic Lanes, Trusted Sources, and Tool of the Week tabs. A draft that can't find at least 3 reputable sources is skipped with a warning instead of being generated with weak sourcing, matching the same quality gate used for Vault article drafts. Admins can trigger a run on demand with an optional Direction note to steer the topic, same pattern as Generate Drafts and Generate Suggestion. Publishing a brief archives whatever brief was previously live into the Vault, publishes the new one as a Vault article, and updates the homepage "Latest Intelligence Brief" card to link to it — all in one click, with no confirmation step.

## [August 7, 2026] — Voice Rule Fix + Inline Editing

### Fixed
- **AI-generated content no longer introduces Keith by name** — every generation prompt (Vault article drafts, AI Tool of the Week suggestions, Intelligence Briefs) now explicitly instructs the model to write naturally in first person without a self-introduction ("As Keith L. Odom, I..."). The platform already establishes his identity elsewhere; content should simply speak as him.
- **Corrected the live "Pulpit AI" Tool of the Week write-up** — its "why it matters" text had shipped with exactly this self-introduction problem; rewritten in place on the homepage, no other fields touched.

### Added
- **Inline editing for all three Content Automation review queues** — Draft Review Queue, Tool of the Week, and Intelligence Brief cards (and, where a Preview modal exists, the modal too) now have an "Edit" button. Editing lets an admin fix a title, excerpt, body, description, "why it matters," or category wording issue in place — click Save to keep the change or Cancel to discard it — instead of discarding a good draft over a small wording problem and waiting for a new one. Only available while an item is still pending (or scheduled, for Vault drafts) — an already-published or discarded item can't be edited.

## [Unreleased] — July 11, 2026 Session

### Added
- **Session lifecycle: Live → Ended → Closed** — events now have an explicit three-state lifecycle. "End Event" (new, on /host) takes an event off the home page but leaves its polls open for stragglers. "Close Event" (new, on /host) locks every poll and moves the event to Past for good. A two-step inline confirm replaces `window.confirm()` for both.
- **Session End Time is now a required field** — Admin → Events → Details. Every new event must set an end time; existing events can be saved without one until it's filled in, but the "Save Details" button will block a save that clears it.
- **Event Status: new "Ended" option** — Admin → Events → Details → Event Status dropdown now has Upcoming → Live → Ended → Past.
- **Auto-end safety net (cron)** — a background job checks every 5 minutes for live events whose Session End Time passed more than 30 minutes ago (using the event's own timezone) and automatically sets them to "Ended." Backstop only — not a substitute for clicking End Event.
- **Public Events page: "Open Polls" section** — lists any "Ended" event that still has open polls, with a direct "Take Poll" link. No countdown/urgency chrome — just the event name and a CTA.
- **Top nav: "Events" renamed to "Events / Polls"** — reflects that attendees can still vote after an event ends.

### Fixed
- **"New Event" quick-create was missing Session End Time** — since it's now a required field on creation, the create modal collects it before allowing "Create & Set Up."

## [Unreleased] — June 18-19, 2026 Session

### Added
- **Admin: Unified Events tab** — replaces the separate Conference tab and Events Page tab with a single Events tab; Details, Sessions, Polls, Q&A, Word Cloud, Announcements, Files, Roles, Publish, and History all live inside one event record in a top-to-bottom accordion flow
- **Polls moved inside sessions** — poll management now lives within each session accordion rather than as a top-level event section
- **Live run panel** — control panel appears inside the Publish section when Go Live is ON; Keith can manage the active session from within the event detail view
- **Deploy All bulk endpoint** — deploys all polls for a session in one action without closing sibling polls
- **Reset All** — deletes all poll votes for a clean redeploy before a live run
- **Sequential vs simultaneous poll mode** — admin toggle controls whether attendee polls deploy one-at-a-time or all at once
- **Reopen All Polls button** — reopens all polls in a session with a single click
- **Delete event from event detail** — admins can delete an event directly from the event detail view
- **Numbered question parser** — imports Keith's numbered docx question format (1., 2., 3.) and maps them to poll questions automatically
- **E2E Playwright lifecycle test** — 12-step test covering the full poll lifecycle (create → deploy → vote → results → reset); all passing
- **Host: result sharing controls** — Show All Results and Stop Sharing buttons appear on /host when closed polls exist; no separate presenter view needed
- **Events page search + filter** — search bar filters by title/description/location in real time; tabs default to "Upcoming"
- **Ask Keith RAG** — AI advisor performs keyword-based retrieval against `vault_content` before each response; top 3 matching articles injected as context
- **Q&A release_mode fully wired** — all three modes work: `all` (immediate), `single` (per-question Eye toggle), `hide_all` (nothing shown to guests)
- **Strategy Room join URL field** — admins can paste a Zoom/Teams/Meet link per session; shown as a "Join Session" button to registered members only
- **Home page strategy room widget — live tier badge** — "Next Strategy Room" card now renders the correct Pro or Executive tier badge from the real session record
- **Vault feed quick-toggle** — ⭐ Feed button on each vault article for instant featured-in-feed toggling without opening an edit modal
- **Training sync validation system** — CI workflow + pre-commit hook enforcing every admin tab has a corresponding training section
- **Strategy Rooms training section** — admin training page documents the Strategy Rooms tab: create/edit/publish/delete flows, tier selection, seat limits, replay URL, notes URL

### Fixed
- **JSZip replaces mammoth for docx parsing** — eliminates DOMParser error that caused silent import failures; docx files now parsed reliably in the browser
- **PDF upload require() fix** — dynamic require() in the PDF upload path replaced with a compatible import; fixes runtime error on Vercel Edge
- **Session delete cascade fix** — deleting a session now cascades to its polls and votes; previously left orphaned records causing deploy errors
- **Scroll restoration fix** — `ScrollToTop` now uses `behavior: "instant"` and sets `window.history.scrollRestoration = "manual"` to prevent browser from restoring scroll position on route change
- **Florida Cocoa spotlight** — auto mode now correctly picks the nearest upcoming event; Florida Cocoa Church of God convention spotlighted as expected
- **Poll deploy error message simplified** — error surfaced to admin is now plain English instead of a raw Supabase error object
- **QA bypass user ID** — E2E test bypass path now uses a valid UUID format; previously caused FK constraint errors in test runs
- **Conference: `likeQuestion` called wrong endpoint** — authenticated heart-likes now route correctly to `/api/conference/questions/[id]/like`; previously both paths hit `/upvote`
- **SessionManager: clear `event_presentations.session_name` when last session is deleted** — prevents stale subtitle showing on public Events page spotlight card (bug root cause: session create synced title to parent event but delete did not reverse it)
- **Session/event file upload silently failed above ~4MB** — uploads now go directly from the browser to Supabase Storage via a signed upload URL instead of through the Next.js API route body, avoiding Vercel's ~4.5MB serverless function request limit; files up to the app's 50MB cap now upload reliably

### Changed
- **Presenter route retired** — /presenter now redirects to /host; one URL for everything
- **Admin: Conference tab removed** — event creation and management fully consolidated into the Unified Events tab
- **Conference: Create Event inline** — "New Event" button in the tab header creates the event and auto-selects it
- **Host war room: tabs eliminated** — single scrollable page when a session is active; Q&A expanded by default, Announce and History collapsible
- **Host war room: idle screen** — shows session picker immediately on load; no extra button required

### Security
- Bump Next.js to 16.2.6 (CVE-2026-44573/44574/44575/44578/45109 — middleware auth bypass + DoS)
- **Conference: Monitor View gated to admins** — "Monitor View" button was shown to all users; now only admins see it
- **Conference: draft polls hidden from guests** — `GET /api/conference/polls` now filters to `is_deployed=true` for non-admin callers
- **Conference: questions scoped per event** — `GET /api/conference/questions` returns `[]` when caller is not admin and no `event_id`/`session_id` is provided

---

## [2026-06-16] — Host War Room, Event Setup Flow, Conference URL State

### Added
- **Host war room** — rebuilt `/host` as a 6-tab unified view: Sessions, Polls, Q&A, Word Cloud, Announcements, and Moderator access; sessions can be activated directly from the war room; live poll results visible in real time (PR #183)
- **Events: access code toggle** — create and edit event forms now include an access code field; toggle reveals the code input; code is stored per event and enforced on the attendee conference join flow (PR #184)
- **Conference: active setup strip** — replaced the passive progress checklist with a sequential setup strip guiding Keith through Step 1 (Add sessions), Step 2 (Create polls), and Step 3 (Go live); strip transitions to a live indicator with "Open war room →" once the event is active; dismissible (PR #184)
- **UI testing and deployment verification protocol** — SHA-match gate documented in KLO CLAUDE.md; Toya must confirm deployed SHA matches expected commit before running any test checklist; stale-build and force-push caveats documented (PR #184)

### Fixed
- **Events: auto-navigate to Conference tab after creation** — creating an event now reliably navigates to the Conference tab with the new event pre-selected; previous implementation used a `window.dispatchEvent` CustomEvent with a 100ms race condition that fired before the tab component mounted; fix lifts `selectedEventId` to page-level state (PR #184)
- **Admin: tab and event state lost on refresh** — switching tabs now updates the URL (`/admin?tab=conference`); selecting a conference event updates the URL (`/admin?tab=conference&event=ID`); refresh and direct links reload the exact view the admin was on (PR #184, closes #185)
- **Events: page scroll to bottom on form close** — both submit and cancel paths now call `window.scrollTo({ top: 0, behavior: "smooth" })` after closing the create form (PR #184)

### Changed
- **Training: Going Live workflow rewritten** — step-by-step guide rebuilt; adds Host Duties section, corrects End Session location, fixes terminology throughout; PDF export updated (PR #181)
- **Training: schedule item terminology** — "session entries" replaces the previous ambiguous label for schedule display items in the Going Live workflow (PR #182)

---

## [2026-06-10] — Conference Polish, Presenter Remote, Events Admin

### Added
- **Presenter Remote** — phone-friendly stage remote at `/conference/present?event_id=X` for Keith to drive polls on stage; shows live vote count, Show/Hide Results toggle, Next button to advance queue; accessible to admin/owner only (PR #124)
- **Admin Events search box** — search input above the event list filters by event name, conference, or location as you type; includes clear (✕) button (PR #127)

### Fixed
- **Conference polls — server-side deploy gate** — `POST /api/conference/polls/[id]/deploy` now checks whether a poll is already active/deployed before setting it live; prevents double-deploy from concurrent requests (PR #123)
- **Conference polls — sequential deploy** — `deployAllPolls` in PollManager now uses a sequential `for...of` loop instead of `Promise.all`; eliminates race condition where two polls could go active simultaneously (PR #123)
- **Conference polls — session_id fallback** — deploy route now closes sibling polls by `session_id` when `event_id` is absent, so polls without an event assignment still correctly deactivate each other (PR #123)
- **Conference polls — stale results on advance** — closing a poll now resets `show_results: false` so the audience never sees the previous poll's results when the next poll goes live (PR #123)
- **Conference — owner role not recognized as admin** — `useConferenceRoles` only checked `appRole === "admin"`, so the owner account (Keith) was treated as an attendee; Presenter Remote button was hidden and poll controls were disabled; fixed by adding `appRole === "owner"` to the admin check (PR #125)
- **Q&A single-release — questions visible immediately** — `released` column in `conference_questions` defaulted to `true`, meaning every submitted question was immediately visible to guests even in single-release sessions; DB migration 20260610000002 sets `DEFAULT false` and updates the `submit_conference_question` RPC to explicitly pass `released = false` (PR #126)
- **Florida Cocoa polls reset** — all 12 Florida Cocoa Church of God 102nd State Convention polls were stuck in "all active" state from a pre-fix deploy; reset directly in DB: `is_deployed=false, is_active=false, show_results=false` on all 12 so the Presenter Remote queue works correctly for the live event
- **Admin Events sort order** — events API was ordered `ascending: false` (furthest-away first); changed to `ascending: true` so the next closest event (Florida Cocoa, June 10) appears at the top of the list (PR #127)

---


## [2026-05-07f] — Strategy Rooms: Full Database-Backed System

### Added
- **Strategy Rooms database tables** — `strategy_sessions` and `strategy_registrations` tables with RLS policies; migrations `20260507000001` and `20260507000002` (seed all 8 mock sessions).
- **Public API: `GET /api/strategy-rooms`** — returns all published sessions with live `registered_count`; supports `?limit=N`.
- **Public API: `GET /api/strategy-rooms/[slug]`** — single session by slug with `registered_count` and `is_registered` for logged-in users.
- **Registration API: `POST/DELETE /api/strategy-rooms/[slug]/register`** — server-side tier gating (pro/executive), seat availability check, upsert with conflict-safe insert, confirmation email on success.
- **Admin API: `GET/POST /api/admin/strategy-rooms`** — list all sessions (including unpublished) with counts; create new sessions with Zod validation.
- **Admin API: `PUT/DELETE /api/admin/strategy-rooms/[id]`** — update or delete sessions by UUID; delete blocked when active registrations exist.
- **Strategy Rooms admin tab** — full CRUD interface in the admin dashboard: create/edit modal, inline publish toggle, delete with confirmation, all with loading states and success/error toasts.
- **`StrategyRoomsAdminTab`** wired into `src/app/admin/page.tsx` as the "Strategy Rooms" tab.
- **Strategy Room confirmation email** — `sendStrategyRoomConfirmation()` in `src/lib/email.ts`; fire-and-forget, never fails the registration request.
- **`StrategySessionRow` and `StrategyRegistrationRow` interfaces** added to `src/lib/supabase.ts`.
- **Zod schemas** `strategySessionCreateSchema` and `strategySessionUpdateSchema` added to `src/lib/validation.ts`.

### Changed
- **`/strategy-rooms`** — converted to server component; fetches live data from Supabase directly; tab UI extracted to `StrategyRoomsClient` (client component) with real register/unregister API calls, loading states, and toast feedback.
- **`/strategy-rooms/[id]`** — converted to server component; fetches session + related sessions from DB; interactive parts extracted to `StrategyRoomDetailClient`.
- **Home page** — `UpcomingStrategyRoom` now auto-pulls the next upcoming published session from the DB; falls back to admin `strategy_config`, then to component defaults.

### Removed
- **`src/lib/strategy-rooms-data.ts`** — mock data file deleted; `sampleDiscussionComments` moved to `src/lib/strategy-rooms-discussion-mock.ts` (discussion thread deferred to future phase).

---

## [2026-05-07e] — Admin Content Batch: Date Fields, Testimonial Create, Survey CRUD

### Added
- **AI Tool of the Week — "Week of / Date" field** — admins can now set a date label (e.g. "Week of May 5, 2026") for the featured tool card. Rendered as muted text next to the category badge. Wired through `ToolConfig` interface, `tool_config` Zod schema, `HomeContentManager`, and `AIToolOfTheWeek` component.
- **Trending Topics — "Week of / Date" field** — admins can set a date label for the trending topics card. Rendered inline next to "Popular this week." Wired through `TrendingConfig` interface, `trending_config` Zod schema, `HomeContentManager`, and `TrendingTopics` component.
- **Testimonials — "Add Testimonial" button** — admins can now create testimonials manually from the Testimonials tab. Opens a create modal (email, organizer name, star rating, quote). New testimonials are created as pending and appear immediately in the list. POST `/api/admin/marketing/testimonials` already existed with full Zod validation.
- **Surveys — Create/Edit/Delete from admin UI** — replaced the "Surveys are created via the database seed" empty state with a full CRUD interface: "New Survey" button in header, per-row Edit (pencil) and Delete (trash) buttons, create/edit modal with Title, Slug (auto-generated from title, editable), Description, Intro Text, is_active toggle, show_on_homepage toggle. Slug uniqueness conflict returns a clear 409 error message.

### Changed
- **Surveys API — POST Zod validation** — `POST /api/admin/surveys` now uses `surveyCreateSchema` (Zod safeParse) instead of ad-hoc body checks.
- **Surveys API — PATCH Zod validation + slug support** — `PATCH /api/admin/surveys/[id]` now uses `surveyUpdateSchema` (Zod safeParse) and accepts `slug` updates.

---

## [2026-05-07d] — Hero Label Field

### Added
- **Hero banner label line is now admin-editable** — the "Technology Innovator • Strategic Advisor • Speaker" text above Keith's name can now be changed from the admin Home Content Manager. Wired through HeroConfig type, Zod schema, HeroBanner component, and page.tsx.

---

## [2026-05-07c] — Admin Save One-Click Fix

### Fixed
- **Admin saves now work on first click** — the Home Content Manager edit modal required two clicks to save (Save Changes → Confirm), causing every admin edit to silently not save if the user didn't notice the second confirmation step. Removed the confirmation dialog. Save Changes now saves immediately; the success/error toast is the only feedback needed.

---

## [2026-05-07b] — Hero Banner Admin Fix + Strategy Config

### Fixed
- **Hero banner edits now persist correctly** — the admin PATCH route previously replaced the entire `hero_config` JSONB column, so saving headline/tagline via the Home Content Manager would wipe the background image set by the Page Composer (and vice-versa). The route now reads the current row and deep-merges JSONB columns so each admin panel only updates its own fields.
- **All JSONB config columns protected** — the merge semantics apply to every column (`hero_config`, `brief_config`, `trending_config`, `insight_config`, `tool_config`, `assessment_config`, `strategy_config`), so no future admin save can silently clobber another panel's fields.
- **Strategy Room saves no longer error on live site** — `strategy_config` column was missing from the production database; migration added.

---

## [2026-05-07] — Document Viewer & Archive UX

### Fixed
- **Document viewer now routes through the KLO app** — "Read More" links pointing to raw Supabase storage URLs are automatically wrapped in the `/documents/view` viewer so users see the KLO-branded page, not a blank browser PDF tab.
- **Future uploads always set the viewer URL** — admin doc uploads now always populate the link field with the viewer URL, not the raw storage URL.

### Improved
- **Document viewer matches vault visual** — `/documents/view` now uses the same dark hero, gradient overlay, title treatment, back button, and container layout as vault detail pages.
- **Admin vault archive UX** — archived items no longer appear in the main Published/Hidden list. A collapsible "Archived Items" section at the bottom shows all archived content with per-item Republish buttons. The Archive toggle is now amber so its state is visually distinct.

---

## [2026-05-07] — Vault Rich Content Fix

### Fixed
- **Vault brief content now displays** — selecting a vault topic (e.g. "Navigating the Moral Frontier of Generative AI in Ministry") now renders the full structured brief (overview, takeaways, pull quote, implementation steps, conclusion) instead of blank. Root cause: API routes returned items with a `db-<uuid>` ID but the rich-content map keys are `v-001`–`v-017`; the lookup always missed. Fix reads `legacy_id` from each row's metadata JSONB (stored at seed time) so the lookup succeeds.

---

## [2026-05-07] — Admin Feedback & QA Standards

### Added
- **Admin save toasts** — every section save in the admin CMS now shows a success toast ("Saved — changes are live") or an error toast with the failure reason. Admins always know if an action worked.
- **Admin QA flows** — `.forensic-qa.json` now includes 5 authenticated admin tests: login, CMS page loads, sections visible, edit modal opens, upload route responds. Quill now catches broken admin saves before they reach Keith.
- **Toast system** (`ToastContext`) — lightweight global toast provider (no third-party library); success = KLO cyan, error = red; auto-dismisses after 4 s.

---

## [2026-05-06] — Document Viewer

### Added
- **Paginated Word doc viewer** — documents split into ~5 pages with Previous/Next navigation, animated dot indicators, and page counter ("2 / 5"). Content fades on page change; card scrolls to top automatically.
- **In-app document viewer** (`/documents/view`) — Word docs render as HTML (via `mammoth`) on a cream paper card floating on the dark KLO background. PDFs open in a native iframe. Unsupported formats show a download fallback.
- **Document viewer toolbar** — Back link, file-type badge, filename, Download button.
- **KLO brand accent stripe** on paper card (blue → cyan gradient).
- **`.klo-doc-body` CSS** — light-mode prose typography: near-black text, 1.85 line-height, styled headings, blockquotes, tables.

### Fixed
- **Admin document upload** — uploading a file in "Latest Intelligence Brief" now saves to Supabase Storage and auto-populates the "Read More" link with the in-app viewer URL.
- **All home sections wired to Supabase** — Latest Intelligence Brief, Trending Topics, Featured Insight, AI Tool of the Week, Quick Assessment CTA all persist changes via the admin CMS. Previously all sections had hardcoded mock data.
- **Word doc mammoth conversion** — resolved `@xmldom/xmldom` 0.9.x incompatibility (pinned to 0.8.13) that caused `DOMParser.parseFromString` failures and silent fallback to "Preview not available".
- **CSP `frame-src`** — expanded to include `*.supabase.co` so PDF iframes render correctly.

---

## [2026-04-24] — Push Notifications

### Added
- **In-app push opt-in pre-prompt** — soft permission request shown before the browser native dialog, on both web and native (Capacitor). Respects previous decisions; forces re-ask on app update.

---

## [2026-04-20] — Admin Broadcast

### Added
- **Admin broadcast notifications** — admin can send a push notification + email fallback to every registered user from the admin dashboard.

---

## [2026-04-15] — CI/CD & QA Infrastructure

### Added
- **Vercel Preview Deploys on every PR** — every pull request gets a preview URL before merge.
- **Flow QA manifest** (`.maven/flow-qa.yaml`) — fleet-wide user-flow QA spec seeded.

### Fixed
- **CI lint** — all lint warnings cleared; `bun run lint` wired into CI gate.

---

## [2026-04-14] — Events Spotlight

### Added
- **Events spotlight system** — countdown timer, session listing, per-section visibility toggles (show/hide heading, countdown, sessions independently).
- **Per-element visibility controls** on the spotlight card.

### Fixed
- **Mobile nav Admin item** — tappable on iPhone with proper 44px+ touch targets.
- **Spotlight event name** — always shows even when session subtitle is present.
- **Spotlight Save button** — always enabled; manual mode with no event picked shows a loud warning before save.

---

## [2026-04-13] — Home Page Editor

### Added
- **Visual click-to-edit home editor** at `/admin/edit` — non-technical admins can click any section on the live home page preview to open an inline editor.
- **Home-page images editable** from the admin interface without touching code.
- **EditorTopBar Exit button** with dirty-state guard — warns before discarding unsaved changes.

### Fixed
- `section_images` column added to DB; async testimonials load fixed; editor dead zone cleared.

---

## [2026-04-12] — Survey & Security

### Added
- **"Optional" pill** on non-required survey questions.
- **Journey-audit spec** and dev-seed.sql (`.maven/`).
- **Prod-write guard** — blocks accidental dev→prod Supabase mutations.

### Fixed
- **Survey Q19/27/28** replaced with single-select; Q31/Q32 optional fields added.
- **Q31/Q32 inserts** made idempotent.
- **Survey answers API** paginated to prevent timeout on large result sets.

---

## [2026-04-10] — CMS & Vault Fixes

### Added
- **Testimonials admin UI** — approve, edit quote, manage visibility.
- **Content visibility toggles** — hide/archive items without deleting.
- **Runtime feedback loop** + Function Audit tool.

### Fixed
- **Vault & Feed** — admin CMS writes now appear on the public site (removed ghost CMS pattern).
- **Marketing testimonials** — admin write connected to public read.
- **SAST workflow** — ESLint Security was failing on every commit; fixed.
- **Creative Studio crash** on parallax preset (missing transition).

---

## [2026-04-09] — Hero & Deployment

### Added
- **Vercel auto-deploy GitHub Action** — pushes to `main` deploy automatically.

### Changed
- **Hero slideshow** — crossfade between Keith's photos at 3-second intervals (was static).
- **Google Play Store badge** — activated as a live CTA link.

---

## [2026-04-07] — Survey Launch

### Added
- **Full survey system** — "AI in the Black Church" survey with 32 questions, AI-powered analysis, progress bar, OG metadata.
- **Auto-advance** on single-select answers.
- **Start Over CTA** in survey navigation.
- **Survey link** in top navigation.

### Fixed
- Atomic submission, input validation, rate limiting.
- Scroll-to-top on route change.

---

## [2026-04-02] — Security Hardening & Training

### Added
- **Security hardening** — rate limiting, MFA, JWT rotation, SAST scanning, structured logging.
- **Admin training guide** — video walkthrough (2:15) covering all 12 dashboard tabs, with professional voice narration and audio toggle.
- **Admin user management** — disable, delete, role changes via card layout UI.

### Fixed
- **CI switched to Bun** (was npm) — resolves lockfile mismatch on every build.

---

## [2026-03-06] — Admin Polish

### Added
- **Inquiries system** — DB-persisted inquiries table, admin Inquiries tab.

### Fixed
- **Poll file upload** — success/error feedback added.
- **Poll creation** — success/error feedback for single and batch creation.
- **Auth hardening** — env var passwords trimmed to prevent trailing-newline failures; dev-login removed.

---

## [2026-03-05] — Conference Engagement

### Added
- **Events page** — featured keynote with daily auto-sync cron.
- **Enhanced poll system** — queue/deploy workflow, file upload, batch creation, admin announcements.
- **Publish/unpublish toggle** for events.
- **Conference schedule admin** — sessions stored in DB (replaced hardcoded data).
- **QR lead magnet page** for engagement.
- **Consultation intake form** at `/consult`.
- **Vault: Event presentations** — admin-managed, shown on home page and vault.

### Changed
- **Vault content** — all items now public; hide/archive is authoritative (removed static seed merging).
- **AI chatbot** opened to all signed-in users (was subscriber-gated).
- **Post-assessment CTA** → Book A Consultation.

### Fixed
- **Conference scalability** hardened for 100+ concurrent users.
- **Word cloud** `voter_fingerprint` NOT NULL constraint fixed.
- **Tablet nav** breakpoint switched `md → lg`.
- **Mobile/tablet responsiveness** on conference and presentation views.

---

## [2026-03-04] — Conference V2

### Added
- **Conference V2** — multi-role system (owner/admin/moderator), live sessions, profanity filter, question likes, archive.
- **Conference Companion** — live polling, Q&A, word cloud.
- **Conference V2 user guide** (HTML, PPTX, PDF).

---

## [2026-03-02] — App Store & Mobile

### Added
- **Capacitor native wrapper** — iOS and Android platform support.
- **Mobile UI polish** — edge-to-edge fullscreen, safe area handling.
- **Generated app icons, splash screens, PWA icon assets**.
- **Playwright E2E tests** baseline.
- **App Store / Google Play badges** in footer.

### Changed
- **Version bumped to 1.0.0**.
- **CSP headers hardened** for app store submission.

---

## [2026-03-01] — Visual Redesign

### Added
- **Hybrid visual redesign** — keithodom-web color palette + Tony Robbins energy + real photos.
- **Animated images** — Ken Burns effect, fade-in on scroll, hover zoom.
- **Photo marquee** on `/consult` — edge-to-edge seamless scroll.
- **Admin analytics dashboard** with role-based access.

---

## [2026-03-01] — Platform Launch

### Added
- **Full KLO platform** built across 5 phases:
  - AI-powered advisory chat ("KLO Intelligence")
  - 4 leadership assessments with PDF/Word/PPT download
  - Content vault (subscription-gated)
  - Booking system
  - Admin dashboard (12 tabs)
- **Role-based auth** — owner / admin / moderator / subscriber / free
- **Stripe subscription** integration
- **Resend email** notifications
- **Supabase** database with RLS
- **Upstash Redis** rate limiting
- **Sentry** error tracking
