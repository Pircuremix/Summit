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
