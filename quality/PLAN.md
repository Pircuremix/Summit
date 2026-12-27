# Summit delivery and teaching standard

## Start every maintenance session here

Read AGENTS.md, README, CHANGELOG, this file and the latest CI job logs. Fetch the current main SHA and release tag. Compare trees before writing. Preserve unrelated changes and never force push. Work from a new branch, inspect the diff, run all checks, and promote a tested commit through a pull request. Never use a release number as proof that a course is complete.

The maintaining AI owns analysis, authoring, negative testing, diagnosis, repair and evidence collection. It must not ask a learner to test a release or invent credentials for a reviewer. Record unavailable evidence as open. Keep user notes and sync directories out of commits, CI logs and screenshots.

## Requirement register

| ID | User outcome | Required evidence | Failure response |
| --- | --- | --- | --- |
| L1 | Per-user launch on CachyOS, KDE and Wayland | Install into clean HOME, start from symlink, query app, inspect desktop entry, test 1.7 scale and keyboard access | Block package on failed install. Record untested hardware separately |
| L2 | Verified automatic update | Trusted workflow and ref attestation, bad signature rejection before extraction, version and traversal rejection, offline start and rollback | Keep last known good version |
| S1 | Durable cross-client progress | Versioned record contract, offline two-way merge, duplicate, collision, malformed input and restore tests | Reject invalid records and protect original data |
| E1 | Current blueprint | Compare effective dates, format, domains, weights, numbered tasks and examples from issuer, including future versions | Log exact differences and flag impacted lessons |
| E2 | 100 flexible increments | Each lesson has retrieval, instruction, decision, reasoning, application, checkpoint and recap. Verify all IDs and cross-links | Block incomplete records |
| E3 | Retention and application | Repeat misses, mixed practice, delayed recall, diagnostic breakdown, timed rehearsal and worked labs | Simulate weak and strong histories and dates |
| E4 | Completion and motivation | Repeatable goals, first-clear awards, completion counters, domain progress, no loss for missed calendar days | Test retries and out-of-order completion |
| Q1 | Unlimited 1,000+ MCQs | Count unique stems by type and underlying concept, valid distractors, frozen IDs, answer integrity and repeat controls | Quarantine errors and rerun the full bank |
| Q2 | Verified educational accuracy | Every item has a blind decision, source locator, explanation of alternatives and ambiguity review tied to its revision | Withhold a course-complete claim on any unresolved row |
| Q3 | Transfer to real decisions | Contrast plausible alternatives, use concrete constraints, work examples, cite historical cases and identify fictional ones | Correct ambiguous or unsupported claims |
| M1 | Continuity | Agent handoff, changes, issue evidence, CI, attested archive, version, rollback steps and post-release checks | Record failed jobs and forward fix |
| M2 | Additional courses | Isolated course identity, no cross-course progress, validated manifest, reusable scoring and review process | Reject collisions and incomplete packages |

## Evidence protocol

1. Record the source URL, issuer, revision, effective window, section, date seen and affected item IDs. Prefer the issuing body for exam facts, standards bodies for technical claims and regulators for case facts. Use licensed books for further study. Never harvest exam dumps, copyrighted collections or student recollections.
2. Build a two-way matrix from every objective to teaching, worked application and assessment. Check the individual examples and exclusions. An objective tag is only an index. Keep missing subtopics in the gap report. Distinguish the scope of each exam date.
3. For each binding, author the learning objective, decision maker, task, constraints and single best outcome first. Write the key and rationale. Each distractor should be right in a nearby but different circumstance. Avoid clues from grammar, length, absolutes and repeated position. Distinguish original cases from reversible vocabulary drills.
4. Export a blind packet with python3 quality.py --blind. Solve before viewing the key. Use a separate review context without author answers. Compare against an authoritative reference, state why the best competing option fails and check for a second defensible answer. Recompute numbers independently. Record disagreements even if the original key wins. The author can perform internal checks but cannot impersonate an independent reviewer.
5. Bind review evidence in quality/reviews.json by ID. Each entry contains revision (item digest), answer (literal option), reviewer, source (HTTPS), section, rationale and alternatives (map of all incorrect options to specific rejection reasons). Use only real review work. Run python3 quality.py --strict. Red means course certification is blocked. Never fill the ledger with generated restatements of a key.
6. Inspect a changed question for downstream notes, practice history, translations and scheduled reviews. Preserve old IDs and old option text or ship a tested migration. Never silently rekey past attempts. Advance the content lock only after diff inspection. Document why each group changed.
7. Run Python tests, node journey.js, install smoke, Playwright and monitor. Test rejected input as well as success. Verify the course audit report in CI. Resolve regressions before tagging. Release application fixes with explicit limitations while curriculum certification remains separate. A strict audit failure forbids describing the course as exhaustive or independently validated.
8. Verify the release commit, archive, checksum, build provenance, fresh install and previous-version restore. On a publication defect halt promotion, preserve evidence, publish a forward fix and recommend SUMMIT_BUNDLED=1 for rollback. Never overwrite tags.

## Learning design and maintenance

Start with a prediction. Give a compact mental model, a worked example and a counterexample. Require recall without cues before giving feedback. Ask for a defensible action and verification evidence. Use short retrieval intervals after errors, then expand successful intervals. Interleave domains and revisit weak areas. Track first attempts separately from retries. Treat low sample sizes as uncertain. Never infer an ISC2 scaled result from local percentages.

Every weekly source job and pre-release check should compare against the last reviewed issuer material. On an outage retry with a bounded timeout. Separate unreachability from a changed claim. For confirmed changes identify affected objectives and dates, build a new effective profile, re-review linked items, test the day before and day of transition, then update the review date with evidence. CI can signal drift. It cannot decide what a new exam means.

For defects record severity, affected IDs, environment, minimal synthetic reproduction, expected and observed result, primary evidence, cause, patch, regression test and verification SHA. A wrong answer, lost history, broken authentication boundary or untrusted update is a blocker. Do not hide failures by relaxing thresholds. Never send learner information externally.

## New courses

Allocate a permanent slug and versioned event namespace. Provide the issuer and effective profiles, domain weights, primary reading, daily records, practical tasks and original items. Run the same review protocol, use synthetic learners to test isolation and migration, and inspect a full rehearsal. Do not import another course's thresholds or score interpretation without evidence.
