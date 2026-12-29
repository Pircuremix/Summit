# Verification matrix

Install jsonschema 4.25.1 in a development environment and run python3 tools/contracts.py. PRs also run tools/change_control.py with the merge base. Use disposable directories and clean environment variables. Never point automated runs at a student's database. Use Python 3.12+, Node 24, npm, Chromium, age, Poppler and the Linux native dependencies installed by check.yml.

| Requirements | Commands and checks |
|---|---|
| S01–10 | python3 tools/governance.py, npm ci --ignore-scripts, npm run check, npm audit --omit=dev --audit-level=high, bash check-install.sh |
| S11–20 | node tests/engine.mjs and node journey.js. Check all 500 concept pairs, 1,500 routine and 100 reserved items, both dates, overdue, high-confidence error and delayed success |
| S21–30 | python3 quality.py, python3 quality.py --strict, python3 monitor.py, python3 tools/audit.py day-1. Inspect the exact missing reviews and source changes |
| S31–50 | python3 smoke.py after installing Playwright Chromium. Review desktop-screens, ratings, navigation, keyboard, notebook, chart and backup behavior |
| S51–60 | python3 -m unittest -v. Include age-keygen. Verify rejected collisions, offline restore, corrupt snapshots, schema refusal, redaction and retained event IDs |
| S61–75 | python3 tests/mutate.py, python3 tests/soak.py, node tests/load.mjs and all native, compatibility and package jobs in .github/workflows/check.yml |

Run the sustained test with SUMMIT_SOAK_SECONDS=3600 before changing persistence internals. CI runs a shorter smoke interval. The scheduling harness also tests 500 deterministic history variants. The mutation harness first requires a passing baseline and then kills three isolated regressions. The hero comparison catches nondeterminism on reload. Run python3 tests/visual.py with ImageMagick to compare six regional color baselines. Inspect changed screenshots before updating via python3 tests/visual.py screens --record and explain any visual change in the PR. Inspect the full screenshots for design drift. Run python3 tests/replicas.py to verify two live clients across an offline restart. Run python3 tests/accessibility.py to visit primary routes by keyboard and gate moderate, serious and critical axe findings. Run python3 tests/benchmark.py to record median and p95 navigation, search, save and question rendering. See the JSON reports in desktop-screens. Screen-reader, keyboard and contrast review on all routes remain separate.

Targets on reference hardware are under 2 s cold and 1 s warm startup, 100 ms navigation and question changes, 150 ms search, 100 ms local save, 1% idle CPU and 300 MiB typical memory. Record hardware, dataset, median and p95 over 30 trials. Synthetic indexing at one million events and 100,000 keys measures a different workload. Report the measured value and avoid claiming a target without evidence.

The dependency-review job submits public npm and crates.io package names and versions from both lockfiles to OSV. It blocks the build on any reported advisory or unavailable result. Review the dependency-report artifact and update the affected package before retrying. The production npm audit runs again during release. The read-only checks upload the dependency index and blind question packet as editorial-evidence. The live course signing gate remains separate from these reports.

The release path also validates a real package install after downloading the published asset. The course fixture replaces only the external attestation call in a temporary test. An independent live signed course remains gated on editorial approval.

Run npm run client to emit the browser modules. CI regenerates them and compares against Git before testing. tests/client-contract.ts checks panel compatibility. The native job runs dbus-run-session -- python3 tests/wayland.py with Weston and no DISPLAY. A temporary server adds a one-time DOM probe to the served entry point. The probe requires the overview heading, lesson title and navigation. It does not simulate KDE, graphics drivers or monitor changes.

On main the course workflow signs a rehearsal envelope. Validate its provenance, refuse its unapproved status and reject a modified copy. Exercise staging and rollback only in a disposable root. Never publish the rehearsal file.

Before publication tests/upgrade.py installs the pinned 2.0.0 tree into a disposable home. The update discovery and download responses are provided locally because the release is still private. The installed launcher verifies the actual archive through gh and tests it before activation. A note and the daily target must survive offline restart, bundled rollback and reactivation. Update the baseline when the data compatibility boundary changes.

Education tests include tests/test_education.py, node journey.js and node tests/engine.mjs. Check 500 stable lookups, 2,000 directed confusion pairs, opposite forms after 24 hours, mixed domains, all choice examples, both task windows, stale signoff mutations and all lab calculations. Inspect the decision and feedback screenshots. Re-run both ordinary and strict quality checks. The unkeyed packet and keyed evidence must be separate artifacts.

Run python3 tools/research.py and python3 -m unittest tests.test_knowledge. Test missing references, malformed locators, self-links, incorrect editions and content revision changes. node journey.js checks all 500 term searches and both prompt directions. Chromium must exercise Library filtering, a worked answer, the linked lesson and the knowledge screenshot. --check is an explicit public-network research operation. A response observation is never editorial clearance.

Run node tests/engine.mjs to check 4,000 generated cues, 3,000 cards, 100 first attempts, comparison ranges and 90-day scheduling. The browser journey must exercise a rollout, return after a pause, and validate choices and quiz navigation. See quality/ACADEMY.md.

For S11–19 run the verification sequence in docs/education/adaptive-tutor.md and inspect the Tutor accessibility result, tutorSelection latency, tutor and tutor-miss captures.

Run python3 tools/handbook.py --write after staging new paths. Check the committed range with python3 tools/handbook.py --base origin/main. Verify the source index with python3 tools/impact.py and the longer synthetic suite with env SUMMIT_LONG_TEST=1 node tests/engine.mjs. Inspect adaptive reload, dashboard, desktop icon, achievement and recovery behavior. Always use a disposable HOME.

## Cross-pool regression

Run python3 -m unittest tests.test_integrity and node tests/engine.mjs. Detect altered keys, collapsed labels, contradictory cues, stale revisions, incomplete blind responses and reserved leakage. In smoke.py verify Studio returns 400 routine decisions and the leadership set accepts feedback. Verify both gates independently. Back up learner records before upgrading and upgrade every sync peer together. Older builds cannot interpret new .12 and .13 attempts. After recording these, preserve the current database and replicas for forward recovery. For rollback, use only an isolated pre-upgrade snapshot with sync disabled.

## Every update · student rehearsal and repair protocol

**Before editing** record the main SHA, tag, open work, platform, affected S/E/Q requirements, route, content IDs, event types, recovery plan and expected user-visible outcome. Use a fresh temporary HOME, no user data, no sync path or identity files. Only the replica test creates its own shared directory. Preserve a failing seed and the smallest redacted reproducer. Never upload personal screenshots.

**Run in this order** and compare with the last known good release.

1. Build with the pinned Node toolchain. Run npm ci --ignore-scripts, npm run check and the table above. Reject generated JS drift, contract failures, dependency findings and unregistered paths. Verify that editions straddle the effective day. Inspect issuer changes beyond the online marker check.
2. Run python3 tools/item_gate.py, python3 tools/review.py, python3 tools/review.py --blind and both quality commands. Keep the keyed reports separate. Compare both lock files to the previous release. tests/test_release.py corrupts each choice in turn. A nonzero structural gate blocks delivery. Any missing academic evidence blocks course approval. A known wrong key blocks both.
3. Run env SUMMIT_LONG_TEST=1 node tests/engine.mjs. Review all 14 profiles, 10,010 synthetic attempts, nested misses, confidence, delays, retries, quota selection and first attempts. Run node journey.js for every lesson and routine prompt. Inspect altered labels as a student. A synthetic right answer does not validate the key.
4. Install Playwright Chromium. Run python3 smoke.py and python3 tests/student_browser.py. The latter uses actual buttons and synthetic notes in batches of ten lessons. It opens the workshop from Ctrl+K, completes 100 seven-item checkpoints with one intentional miss every tenth day, restarts between batches, uses the reserved set, resumes halfway and checks 710 responses, 100 notes, 100 distinct completions and 100 reserved decisions after reload. Answer lookup is an oracle for software behavior only. Capture the failing screen and console. Compare screens/student.json to the expected counts.
5. Run visual, accessibility and benchmark tests. Review screenshots of the tutor, answer correction, menu, editor, notebook, reserved state and course finish on light, dark and narrow layouts. Check keyboard order and focus after navigation. Compare measured latency with prior builds. Exercise offline restart, rejected stale writes, backups, restore, signed installer, rollback, profile isolation, real replica convergence and virtual Wayland. Record unavailable environments explicitly.
6. For any failure, stop promotion. Record the failing command, assertion, reproduction seed, synthetic event order, expected and actual result, environment, impact and responsible module. Reproduce on base and head. Add a regression that fails for the original cause. Repair the smallest relevant layer. Rerun the focused test, adjacent workflows and complete CI on the corrected SHA. Inspect the new artifacts. Do not change thresholds, suppress errors, regenerate locks or replace image baselines to make a failure disappear. Review intentional changes against their design first.
7. After merge check the tested head against the merge tree. Verify main jobs, actual release tag, attestation, downloaded digest, smoke install, preserved synthetic data, and independent course rehearsal. Append links and residual risks to the PR. Reopen defects on regression. If a deployed release is broken, publish a corrected higher version and preserve recovery copies. Never rewrite a tag.

The maintainer AI must use this protocol even for content-only revisions. GitHub runs the automated portion. The issue log, screenshot inspection, adjudication and correction loop remain the responsibility of the active maintainer.

### 3.0 installation regression

The development tree could import item_design.py while the installation allowlist omitted it. Reproduced in both Python compatibility jobs and locally in infrastructure/verify.sh. Keep the install smoke isolated from PYTHONPATH and all account directories. Compare installed modules with source, fetch ui/actions.mjs from the installed server, and check a decision item through the API. Validate both the source install and downloaded archive. Add similar coverage whenever introducing a runtime module.

## 3.1 evidence regressions

Run python3 tools/coverage.py, python3 tools/item_gate.py and python3 -m unittest discover -s tests -p test_sources.py. Check 500 unique decision targets by lesson, reserved isolation, author key comparisons and missing, malformed or mismatched option evidence. In the leadership browser journey expand Check the four choices after submitting, confirm the review limit appears and exit the session. Treat a strict academic failure separately from software results.

## 3.2 academic checks

Run python3 tools/academic.py and python3 tools/item_gate.py. Require 1,600 matching keys and 6,400 annotated occurrences. Test modified answers across forward, reverse, case and final items. Reject missing, duplicated and short edition rubrics in the bundled pack. Verify the Day 1 evidence text and numbered readings in the browser screenshots. Run python3 quality.py --strict separately and report every open review.

## Passage regressions

Run python3 tools/passages.py, python3 -m unittest tests.test_passages and python3 tools/item_gate.py. Change a retrieval prompt, scenario and reserved case in memory to test stale evidence detection. Reject missing constraints and non-HTTPS evidence. Compare the scenario key and alternatives with their previous release. Keep the keyed output separate from the unkeyed assignment. Report strict results even on a successful build.
