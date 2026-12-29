# CISSP teaching and evidence register · 2026-12-28

Work from the exam date. Confirm the assigned outline, then read the cited passage and its exceptions. Capture a student's decision before exposing the explanation. A count is useful for tracking assignments. Approval requires independent judgment.

## Twenty outcomes

| No. | Outcome | Implemented evidence and remaining work |
|---|---|---|
| 1 | Book audit | All 100 print headings checked. Local vocabulary index covers 500 terms with 295 literal or alias hits and 205 topic research leads pending passage-level checks. Review the claim in context even for hits. |
| 2 | Coverage | The teaching export links 124 edition-task rows to days, concepts, demonstrations, artifacts, assessment and evidence. Check each example within the objective independently. Task 3.7 remains external. |
| 3 | Knowledge | 500 distinct defined concepts. Add up to 2,000 more only with source, counterexample, scope and independent validation. |
| 4 | Independent review | Blind export and separate keyed ledger for 1,400 routine and 100 reserved cases. Approval outstanding. |
| 5 | Lectures | 100 guided seminars combine predictions, worked contrasts, timing, outcome and application. Time estimates include practice. Longer standalone lectures require further authoring. |
| 6 | Judgment | Seven rotating decision qualifiers with explanations. Give a reason and identify a fact that reverses the recommendation. |
| 7 | Comparison | All 1,000 within-lesson pairs have paired cues and definitions. Select cross-domain misconceptions separately. Combinations have no independent quality signoff. |
| 8 | Depth | Plain-language rationale, professional definition, contrasting case, applied decision and issuer prompt. More differentiated explanations per audience remain open. |
| 9 | Connections | Prerequisites, next contexts and paired exercises link concepts. Validate transfer through the second case. |
| 10 | Incidents | 100 distinct linked reports with lesson decisions and suggested responses in profile.json. Filter by domain and text in Library. Independent factual review remains open. |
| 11 | Spacing | Correct recalls separated by at least 24 hours earn intervals of 1, 3, 7, 14, 30, 60 and 90. Guesses shorten delay. Course progression can bring review forward. |
| 12 | Recall | 3,000 self-check cards across six formats. Run the verified pair separately for durable scoring. Individual content review pending. |
| 13 | Diagnosis | Guessed answers, confident misses, role confusion, units and sequencing trigger corrective cues. These are prompts for investigation. |
| 14 | Teach-back | Each practicum asks for a response and a four-point self-check against a reference answer. No automated grading of free prose. |
| 15 | Item audit | Automated checks cover the entire original bank. Two prompts revised after triage of 43 flags. See STATUS.md for the remaining 41. Independent blind decisions still required. |
| 16 | Expansion | Practice adds 4,000 mechanically generated variations with separate temporary scoring. These rely on the same 500 concepts. The target of 5,000 independently authored and reviewed questions remains open. |
| 17 | Simulation | Diagnostic, cumulative, adaptive, domain and timed sets plus a reserved 100-item untimed first-attempt assessment. Fixed form lengths are practice choices. Validate difficulty before claiming calibration. |
| 18 | Assignments | One named artifact for each day. Use the decision, evidence test, sample action and rubric. Each assignment has a worked decision record, acceptance test and rotating audience brief. |
| 19 | Organization | Summit Health Systems spans eight phases. A recorded pilot or wider rollout changes later evidence requirements. The simulation uses the most recent earlier decision. |
| 20 | Consolidation | Days 86–100 overlay cumulative assignments on existing lessons. Review shows delayed retries and first-choice results. Targets are local study goals only. |

## Learner journey

In Course, predict before opening the seminar. Use the definitions and contrast exercises. Translate the decision to the hospital or its supplier and draft the day's named artifact in Notebook. Give the recommendation, its owner, its limiting assumption and how to verify it. Select a rollout in Notebook. Revisit the previous decision on the following day. A pilot asks for expansion evidence. A broad rollout requires a rollback plan.

Practice variations and flashcard sets live only in the current view. Their retries do not grant XP. Use scored practice for long-term retention. Under Review use the diagnosis set early and retain the reserved assessment for day 99. The reserved assessment uses a separate pool, no interim explanations and no timer. On completion inspect the distractors. Delayed checks count the first retry at least one day after initial practice per item. Small samples cannot establish readiness.

## Review procedure and privacy

1. On an authorized machine run `python3 tools/book_check.py guide.epub practice.epub --locators`. Compare with quality/chapter-candidates.json. Only IDs and chapter numbers belong in Git. A lexical match can be incidental or refer to another sense. Revisit all candidates when editions change.
2. Run `python3 tools/review.py` privately for the concepts, tasks, items, reserved cases and flagged review queue. For each 2024 and 2027 task, enumerate missing subtopics, then assign introduction, explanation, demonstration, retrieval, application and reassessment. Flag deficits in the issue. Keep academic scope and learner performance separate.
3. Give an independent reviewer only `python3 tools/review.py --blind` output. Collect a blind solution and precise authority, then have a different editor reconcile the key, alternatives and ambiguities. Store accepted evidence using quality.py's review contract in reviews.json or final-reviews.json. Any change to a question or lesson expires its approval. Never commit a generated signoff.
4. Run both quality gates, browser, engine, journal, packaging and restore checks. The strict command must withhold clearance while any scope, item or reserved decision remains open. Test the unmodified bank and the new pools separately.
5. Journal events retain plain-text rollout and capstone markers in the existing sync protocol. The first matching response in history for each revision counts even after a note edit. These records are learner-controlled and are unsuitable for proctoring. Reserve room in notes. No overwriting or silent truncation is permitted. A newer question revision starts new evidence. Preserve backups before rollback.

## Current review queue

Course 1.6.0 adds two applied decisions to each lesson. Use the [editorial protocol](../docs/education/ACADEMIC.md) and retain the reserved pool. Review pending evidence even for items without a wording flag.
