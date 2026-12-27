# Summit application acceptance plan

Scope for 1.2 · Keep the shipped educational corpus and learner identifiers unchanged. Make navigation, practice, statistics and recovery usable offline from the existing launcher. Test the application independently of editorial clearance.

| # | Improvement | Acceptance criterion |
|---|---|---|
| 01 | Application shell | Group the primary routes, show the selected route, course, edition, XP and save state. |
| 02 | Design system | Reuse layout, type, icon, control, panel and feedback components across routes. |
| 03 | Responsive desktop | Keep the reading column legible at fractional scale, laptop and narrow viewport widths without horizontal page scrolling. |
| 04 | Reading settings | Persist theme and text size across launches. Honor reduced motion. |
| 05 | Keyboard access | Provide a skip link, visible focus, search shortcut, answer keys and keyboard feedback navigation. |
| 06 | Unified search | Locate an objective, concept, definition or lesson by text and open it directly. |
| 07 | Course filters | Filter by domain and completion state, with a useful zero-result state. |
| 08 | Study dashboard | Surface the next unfinished lesson, review queue, activity and daily target without invented data. |
| 09 | Learning pace | Translate an optional exam date and remaining lessons into an actionable pace. |
| 10 | Statistics | Show attempts, accuracy and distinct prompts with selectable time windows and denominator labels. |
| 11 | Activity history | Show local-calendar study days, streak and activity counts with accessible text. |
| 12 | Diagnostic practice | Separate first-try accuracy and unresolved items by domain. Start a focused retry. |
| 13 | Saved questions | Star or unstar a prompt and practice a saved collection. |
| 14 | Session lengths | Offer short bounded sets and unlimited practice, respecting domain and prompt type. |
| 15 | Lesson presentation | Reveal definitions individually and keep the worked decision, study references and checkpoint together. |
| 16 | Draft protection | Save written predictions automatically, show errors and retain drafts during navigation. |
| 17 | Interrupted sessions | Recover the question, choices, response and counters after restart. Keep absolute deadlines for timed work. |
| 18 | Backup and recovery | Export portable progress, validate imports before applying them, merge by ID and reject conflicting records. |
| 19 | Durable storage | Commit session and answer together, preserve legacy records, retry unavailable sync and prevent stale writers from overwriting current state. |
| 20 | Performance and resilience | Index questions and append progress incrementally. Exercise long histories, storage faults and browser journeys in CI. |

Release evidence must distinguish measured behavior from targets. Do not promise a frame rate, zero latency, universal compatibility or immunity to data loss. No real learner records in screenshots or tests.

## Implementation and maintenance

The application uses browser-native ES modules, semantic HTML, CSS custom properties and a Python standard library service. The released app needs no JS package manager, CDN, remote fonts or development server. Keep question content out of UI modules. Treat installed course packs as trusted code. Escape learner input with `esc` before inserting it into markup.

| Files | Responsibility |
|---|---|
| index.html, app.js | Persistent shell, route registration and startup recovery |
| style.css, peak.svg, ui/icons.mjs | Theme tokens, responsive grids, reading widths, icons and illustration |
| ui/core.mjs | Shared controls, action dispatch, keyboard handling, focus, timers and draft flushing |
| ui/model.mjs | Load once, index by question and domain, append acknowledged events, calculate review due dates and serialize writes |
| ui/stats.mjs | Overview, pace, local-day activity, domain breakdowns, achievements and recommended practice |
| ui/practice.mjs | Weighted sampling, checkpoint queue, saved collection, deadlines, answer feedback and results |
| ui/study.mjs | Search, lessons, journal, lab input, reading links and data controls |
| summit.py, storage.py | Loopback routes, event validation, SQLite transactions, outbox and v1 file exchange |
| launch, updater.py, install.sh | Private launcher, release verification, candidate tests and local installation |

To add a screen, register it in app.js. Call start to reset the previous timer and actions. Compose controls from core and render once with show. Build the next state without modifying the current object. Await save before showing success. Keep timers and asynchronous callbacks scoped to the active screen. Format touched JS and CSS with Prettier 3.5.3 using single quotes and a 100-column width. Format Python with Ruff 0.11.10 at 100 columns.

## Invariants and diagnosis

1. The client submits a course revision, complete preference/session state and new events. The revision change and events commit together under SQLite FULL synchronization. A stale tab receives 409. Preserve any unsaved prose separately before reloading that tab. A failed write must leave the last acknowledged answer intact.
2. Sync uses immutable event IDs. Publish each file by hard link from a private temporary file. A failed mirror leaves a pending row. Each launch or save retries up to 128 rows. A large restore can take several batches. Slow storage can delay acknowledgement. Never clear pending records by deleting the database.
3. Checkpoints append incorrect prompts again. The final completion event is written with session clearance. A timed run stores a fixed question sequence, current choice order and absolute expiry. Changing the system clock affects deadlines. Preserve stable item IDs and option strings or implement a migration before changing course material.
4. A backup import validates the course, state and events. On ID conflict, compare the private original and backup offline. Never upload learner records with a bug report. For rollback, preserve the whole data directory, use a separate SUMMIT_HOME with sync disabled and restore a compatible snapshot. Never overwrite a newer database with a partial event replica.

## Verification map

- 01–07 and 15–17 · Run python3 smoke.py with Playwright Chromium. Inspect synthetic screenshots from the desktop-screens CI artifact at desktop, laptop and narrow sizes. Verify focus, clipping, feedback, theme contrast, search and completion. Restart mid-response and mid-rehearsal.
- 08–14 · Run node journey.js and the browser journey. Validate both blueprint boundaries, domain filters, review intervals, day 100, saved practice, goals and time windows. Inspect the empty dashboard and populated statistics. Do not infer an exam score from practice accuracy.
- 18–20 · Run python3 -m unittest -v, node journey.js and bash check-install.sh. Test partial import, ID collision, stale writes, malformed replicas, unavailable folders, offline restart, one-time credit and installer launch. Measure indexing and 100 draws on 50,000 synthetic attempts separately from browser startup. Compare on the same runner class before calling a change faster.
- Release · Keep the content integrity check and the independent editorial gate separate. Verify the main build, provenance, tag and archive. A simulated viewport cannot certify the physical GPU, compositor or display. Record remaining checks in STATUS.md.
