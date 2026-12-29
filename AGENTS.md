# Summit maintainer handoff

Start every session with [the recovery guide](docs/START.md) and [project memory](docs/MEMORY.md). Every PR must append the five named fields and update the affected handbook chapters, handoff and changelog. Stage intended files before running python3 tools/handbook.py --write. Stage the register and check the complete committed range against main. Never edit evidence to make CI pass. Read docs/education/ACADEMIC.md and docs/education/MODELS.md before changing learning logic.
Read [quality/PLAN.md](quality/PLAN.md) first. Run python3 quality.py and python3 quality.py --strict separately. Report outstanding evidence with exact counts.
For application work also read [quality/APPLICATION.md](quality/APPLICATION.md) and follow its verification map.

Read README, CHANGELOG, sources.json and the current course before making changes. Treat student records as private. Never commit events or credentials. Keep application delivery and course certification separate. The original preview branch is retired. Work on main via reviewed pull requests.

## Research and review

1. Before each release, weekly and when ISC2 announces a change, check the official certification page, current outline, future PDF, exam policies and transition dates. Compare task numbers, examples, weights, format, languages and dates. Record date, retrieved URL, document revision, relevant section and impact in a PR. The weekly monitor checks only accessibility and markers. A failure requires investigation. Never bump the review date to silence CI.
2. Maintain a matrix of objective, subtopic, lesson, scenario, retrieval prompts, source section and reviewer. Current day mappings are starting points only. Prioritize missing subtopics and a distinct 2027 curriculum. Objective 3.7 remains external. Do not imply full coverage from domain counts.
3. Use approved public standards and licensed references. Link books. Reject recalled exam content, dumps and copied vendor banks. Author new situations with one decisive constraint and plausible alternatives. For each ID, record an independent blind solution, exact supporting passage reference, explanation of every distractor and ambiguity check. Recompute numerical answers independently. Flag unresolved disputes and withdraw affected items. Version changed IDs and migrate histories. Automated key checks cannot certify instructional truth.
4. Do not certify course completeness without independent SME approval for every item and complete objective mapping. For Linux delivery run browser, installer, attestation, rollback and restore tests. Track accessibility, physical KDE testing and repository protections separately. None of these signoffs can be invented. Review misses and confusing distractors from consented, anonymized feedback only. Never convert raw practice accuracy to a probability of passing.

## Teaching and extension

Each day has a decision, a written prediction, contrastive concepts, application, corrective feedback and teach-back. Include worked examples and measurable defensive exercises. Review misses immediately, then space successful retrieval and mix domains. Give XP for first successes, avoid streak penalties. Course rows use objective IDs | title | original case | five term=definition pairs separated by semicolons | rationale. First pair keys the case. Never reorder published rows or pairs without a migration. IDs use day.index, 0–4 forward, 5–9 reverse 10 initial case, 11 transfer case and 12–13 applied cases. Keep the paired decision record in contrasts.txt aligned with both cases.

For another certification create a separate course directory, versioned event namespace, domain and effective-date manifests, source registry, independent blueprint tests, stable IDs and labs. Check pack-specific constraints and the two-edition parser before enabling a selector. Require the same editorial gates. The present UI serves one course.

## Sync contract v1

Use cissp-v1/<id>.json with random 32-character lowercase hexadecimal id, integer v=1, at in Unix milliseconds, kind, string key and value. See summit.valid for accepted values. Answers store the chosen text and item ID. Notes and exam date use latest (at,id), achievements use set union. Sort by (at,id) and deduplicate on ID. Reject collisions and unknown versions. Publish immutable records via hard links. Use a private encrypted transport. Test offline convergence, conflicting edits and restore before shipping another client.

## Delivery

Use focused branches, linked issue, PR with rationale, validation evidence, migration and rollback notes. Review the diff, run README checks, update CHANGELOG and VERSION. On a version bump main builds an attested release. Verify the published SHA, asset and job logs. Never reuse a version tag. Never auto-promote a failing build. Diagnose workflow failures from job logs. Revert by forward commit, preserve learner data and rerun checks. Track outstanding work in CHANGELOG. Scheduled checks do not constitute autonomous AI maintenance.

## Platform work takes precedence over historic path examples

Read PROJECT_STATE.md, HANDOFF.md, REQUIREMENTS.md and the latest release checks before changing code. Trace each change to a numbered requirement, add a failing test or explain the baseline, implement the smallest compatible change and run TESTING.md. Update documentation, known issues and release notes in the same change. Use a pull request from current main. Review migrations, dependency and permission changes separately. Do not edit evidence to make a test green. Never run a fixture against a learner home. Do not expose raw notes, databases or launch URLs. After merge compare the tag with the intended tree, verify the archive and attestation, rerun the installation journey and record unverified hardware or editorial evidence explicitly. On failure stop promotion, preserve logs with private fields removed and prepare a forward fix. Never infer independent approval from an AI-generated review.

## Browser build and independent evidence

Change TypeScript sources first. Run npm run client with the locked compiler and stage emitted JS. Run npm run check from a clean checkout. Never fix generated files by hand. Check the native Wayland probe and X11 logs separately. On main also inspect the course workflow rehearsal. Confirm the test pack fails production validation and changed bytes fail verification. No test-only status may be promoted. Keep hardware and editorial exceptions in the register until direct evidence is attached.

## Education changes from 2.2 onward

Read quality/EDUCATION.md before authoring. Keep coaching.txt aligned with permanent forward IDs in course.txt. Update tasks.txt for each affected objective in both windows. Run python3 tools/review.py and inspect the keyed report privately. Give a solver only the separately shuffled unkeyed-assignments artifact. Review the per-task revision and lesson revision as well as each question hash. Never write generated approvals. Every new feature must survive a real question miss, a resumed session, both exam dates, a second course without the extension and a packaged update. Do not mark 3.7 taught by adding a link.

## Research and teaching notes

Read quality/RESEARCH.md before touching a publication, term or teaching note. Run tools/research.py, reconcile the whole trace, inspect source changes against applicable editions and identify affected review records. Keep the authenticated pack manifest, installer and revision checks in sync. Write original explanations. Never use an excerpt or contents page to certify a whole book. Confirm browser access to external readings separately from the optional native shell.

For book updates follow quality/BOOKS.md. Run tools/book_check.py only against authorized local editions. Only metadata, original teaching material and range arithmetic belong in releases. Never stage publisher files.

Follow quality/ACADEMY.md for all educational changes. Review the 20-outcome table, preserve withheld items, regenerate chapter candidates only from authorized sources and track independent approval separately.

For the CISSP incident library, preserve one unique linked record per day. Read each original finding and separate source facts from the learner's hypothetical response. Verify filtering, notebook routing, audience and acceptance test. Run tests/test_clinic.py through unittest and tools/review.py. Confirm that each term has a guide candidate or a research lead. Record source section and exceptions separately before approving a claim. Recheck quality/STATUS.md after changes to cues.

The adaptive tutor uses packages/learning-engine/tutor.mts and persisted Mixed study sessions. Verify the flow with docs/education/adaptive-tutor.md. Never include reserved items or equate a same-session retry with delayed mastery.

## Every content revision

Run tools/integrity.py and compare the keyed report with the last release. Review every new similarity candidate and every label in the UI. Require stable event values and test previous final codes. Follow docs/education/ACADEMIC.md for separate blind reconciliation. Preserve learner data as specified in HANDOFF.md.

## Mandatory student release loop

Start with docs/OPEN.md. Follow the 3.0 protocol in TESTING.md on every update. Run tools/item_gate.py on both pools. Check 6,400 displayed choices at this baseline. Run tests/student_browser.py on disposable data after building the client. Block release for a new failure, reproduce it, write a failing regression, repair the cause, rerun the smallest test and the entire workflow, then record the evidence on the PR. Never submit synthetic reviewer evidence. Never use the real learner account to test.

## Evidence maintenance

Run python3 tools/coverage.py and tools/item_gate.py with Python 3. Keep .0–.14 stable and reserve the final. Recheck changed definitions, examples, labels and notes in primary passages. Rerun the blind comparison independently. Never promote a lexical hit, author answer, generated report or concept note to academic clearance. Update the per-day table only after diagnosing every difference.

## 3.2 academic maintenance

Run python3 tools/academic.py as well as the item gate. Resolve discrepancies before regenerating the edition review with --write. Pair retrieval IDs in course.txt order, never the presentation order. Record author solutions independently of signed ledgers. Verify a specific applicable passage for every claim, including alternatives. Do not treat a group reading, repeated author review or a matching key as an external assessment.

## Source review loop

For each change read quality/PASSAGE-AUDIT.md and follow the protocol in docs/education/ACADEMIC.md. Run python3 tools/passages.py. Revisit changed source sections, rendered labels, assumptions and competing options before updating any fingerprints. Preserve the separation of source candidates, author comparison and independent reviewer decisions.
