# Editorial operating procedure

Read the [teaching plan](../../quality/EDUCATION.md), [evidence register](../../quality/STATUS.md), [book plan](../../quality/BOOKS.md) and [pack format](../../quality/PACKS.md). Separate factual accuracy, curriculum coverage, instructional usefulness and statistical validity. A correct key alone establishes none of the other three.

## From an authority to a learner decision

1. Compare [issuer scope](https://www.isc2.org/certifications/cissp/cissp-certification-exam-outline), [transition](https://www.isc2.org/insights/2026/11/cissp-exam-outline-update), [CAT rules](https://www.isc2.org/certifications/computerized-adaptive-testing), [certification](https://www.isc2.org/certifications/cissp) and [test day](https://www.isc2.org/exams/exam-day). Route by exam date. Current dates are 2024-04-15 and 2027-04-15. Compare objectives and examples manually after python3 monitor.py. Network checks only detect selected drift.
2. Record the claim, scope, edition, governing authority, section, exceptions and access date. Use issuer documents for exam scope, governing standards or regulators for technical and legal claims, and lawful editions of teaching materials for explanations. Do not publish paid text or recalled questions. The 2026-12-28 book inventory has 295 provisional literal or alias matches, plus 205 research leads. Neither count is a factual approval.
3. Run python3 tools/impact.py with a URL fragment before and after changing a source. Save the union of dependent scope rows, lessons, terms and ordinary and reserved IDs for review. The reverse index is conservative at lesson granularity. It identifies candidates, including linked lessons. It cannot identify a changed passage at an unchanged URL automatically. Invalidate affected approvals and re-read the passage. Use python3 tools/audit.py day-12 for an example ID lookup.
4. Define an observable decision with the actor, constraints, relevant time and authority. Draft an original scenario and a counterfactual. Give each distractor a function such as wrong actor, wrong sequence, excessive cost, or a valid response to different facts. Record what would make each one correct. Protect stable IDs and historical choice text.
5. Run python3 tools/review.py --blind for shuffled unkeyed tasks. A qualified independent solver receives only the blind packet. Record reasoning before comparing with python3 tools/review.py. A disagreement or two defensible options blocks approval. Withdraw a disputed live prompt through a tested pack revision preserving historical interpretation. Use a hash-bound retirement for wording edits and refuse a mismatched replacement. Do not silently change scoring history.
6. Check all alternate choices, wording, semantic overlap, numeric recomputation, accessibility and transfer to unfamiliar situations. Record evidence in quality/reviews.json, quality/final-reviews.json and quality/scope-reviews.json using quality.reviewed and education.signed_scope. A filled field is not authentication of a reviewer. Independently verify identity and competence in the PR.
7. Run both quality commands and publish the counts. Only a clean strict gate plus independent evidence, approved manifest and publication checks allow course approval. Current practice is supplemental. Objective 3.7 remains external.

## Next 20 outcomes

| # | Delivery and remaining proof |
|---|---|
| 1 | Bayesian concept estimates in evidence.mts. Fit parameters against independent data before claiming predictive accuracy |
| 2 | Decaying memory estimates and spaced queues. Compare against fixed spacing |
| 3 | Repeated substitutions and confident misses in Expedition and Review. Validate diagnoses |
| 4 | Contrast, retrieval, alternate decision and retry. Expand instructor-specific interventions |
| 5 | Experimental one-parameter difficulty model. Item calibration and discrimination estimates remain open |
| 6 | 1,500 routine questions. Target 5,000 independently authored and reviewed. Generated drills excluded |
| 7 | Blind and keyed pipelines, flags, revision checks and review ledgers. Approval outstanding |
| 8 | Management cases, decision owner and acceptance tests. Additional management bank needed |
| 9 | Distractor examples and contrast feedback. Individual rationale verification remains open |
| 10 | Eight qualifier prompts in seminars. Add independent paired qualifier items |
| 11 | 500 concepts. Target 2,500 meaningful entries after extending the five-term format |
| 12 | 100 changed-context cases and seminar counterfactuals. Test generalization |
| 13 | Earlier lesson prioritization after repeated misses. Curate finer prerequisite edges |
| 14 | Plain language, manager, operator and auditor perspectives. Expand executive and examiner explanations |
| 15 | Seven levels with delayed evidence. Every concept has one keyed case across both pools. More unseen measures are needed |
| 16 | 100–150 adaptive routine rehearsal and separate 100 reserved cases. Target 500 independently reviewed reserved items |
| 17 | Domain results, delayed rechecks, recent gaps and challenge progress. No passing estimate |
| 18 | Tutor evidence across 100 days. Preserve checkpoints and written work. Automatic workload planning remains open |
| 19 | Single-question view, keyboard, pause, optional direct launch. Physical usability review remains open |
| 20 | Source impact, documentation gates and synthetic runs. Independent educational outcome studies remain open |

Before expanding counts, migrate fixed loader, item IDs, cross-links, event validation, exam quotas, pack schema, installer and update tests together. Never inflate counts with permutations. Follow [learning research guidance](https://ies.ed.gov/ncee/wwc/Docs/PracticeGuide/20072004.pdf) and [testing standards](https://www.testingstandards.net/) as starting references. Validate any proposed score interpretation with its intended population.

## Review protocol for course 1.8.0

1. Run python3 tools/review.py and keep the result separate from blind work. The integrity section lists 100 lessons, 500 term links, 1,600 decisions and 124 edition assignments. Inspect the evidence URL and section in context. A related source or vocabulary match is a research lead. For each edition compare every issuer example with the linked instruction, retrieval, decision and feedback. Record uncovered exceptions explicitly. Leave unmapped rows open.
2. Send only the output of python3 tools/review.py --blind to an independent subject specialist. Require one JSON object per line with code, choice (exact displayed text), solver, reason, section and ambiguity. Record “none” only when no ambiguity remains. Freeze responses before revealing keys. Keep identifying details private.
3. Pipe the responses to python3 tools/compare_review.py. It rejects duplicate or stale codes and empty evidence. Resolve every adjudicate ID, including any ambiguous agreement, and every missing response. Compare the reasoning and primary passage manually. Map displayed choices back to their underlying keys for the signed ledgers. The tool never writes approvals. Confirm conflicts of interest and preserve the original decision outside the public repo.
4. Investigate token overlap at Jaccard 0.52 or higher with at least three distinct tokens after aliasing. Check false positives caused by opposite directions and antonyms. Also search manually for equivalent ideas using different words. Inspect all four options and explain the one fact that makes each competing concept fail here. Category and example hints are author guidance only.
5. Preserve old choice values. In readings.json record the previous digest, reason, replacement digest and revised stem or labels. A structural disagreement blocks loading. For a scoring change design a separate versioned identity and migration. Re-run both gates, the blind export and the full browser and update matrix. Never infer approval from cleared flags.

## Item production gate · 3.0

**Define the use first.** The [issuer outline](https://www.isc2.org/certifications/cissp/cissp-certification-exam-outline) establishes scope and weighting. The [CAT overview](https://www.isc2.org/certifications/computerized-adaptive-testing) describes delivery. Neither gives Summit access to protected questions, calibration or the official decision rule. Adapt general single-best-answer principles from the [NBME guide](https://www.nbme.org/educators/item-writing-guide) only for item construction. Teaching prompts and exam simulations have different purposes.

1. Write an item card with the effective edition, objective, exact subtask, source URL and passage, source revision, access date, actor, authority, asset, trade-off, mechanism, outcome and one falsifying counterexample. Confirm the technical claim against an applicable standard or authoritative primary account. Identify jurisdiction and exceptions. Use original words and situations. Reject exam recollections, dumps and paid bank copies.
2. Write the decision and expected reasoning before the alternatives. A reader should be able to attempt an answer with the alternatives covered. For BEST establish the optimization criterion. For FIRST make sequence material. Include the constraint that disqualifies the nearest competitor. Avoid trivia, trick negatives, gratuitous facts and unsupported rules about what a manager always does.
3. Use four parallel choices at the same level of abstraction. Assign the three competitors distinct misconceptions. For each, state the blocking fact and a change that makes it appropriate. For the key name the decisive fact and authority. Check equivalent meanings, grammatical cues, absolute terms, length clues, giveaway repetitions, alternate interpretations and all display orders. Independently calculate numerical answers including units and rounding.
4. Select retrieval, scenario or action in item_design.py. Retrieval is spaced learning and cannot enter a new timed session. Action labels map to stable raw concepts. All scenario stems must contain context and a question. Changes to a scored meaning require migration and replay tests. The original lesson, transfer file, reading companion and coaching bindings supply the semantic mappings. Review the assembled display, not just the source row.
5. Inspect the unkeyed packet and keyed output separately under the blind protocol above. Run python3 tools/item_gate.py for the keyed option inventory. Check revision and lesson digests, form, wording, stem, every actual label, definition, example, rationale, scope, alternative reasoning and source section. Existing keys are never automatic factual evidence. Inspect the two overlap candidates and preserve discriminating words such as opposite directions.
6. Before approval require an independent specialist to verify every item and an editor to resolve objections. In addition to the quality.reviewed fields, record form, decisive_fact, a distinct option_reasoning entry for every raw choice, plus true one_best, parallel_options, no_clues, original and scope_fit. A retrieval approval covers teaching use only. Never set these mechanically. On any unresolved contradiction withhold approval and withdraw affected content with a compatible correction.
7. Commit reviewed digest changes in quality/lock.json and quality/reserved-lock.json after inspecting old and new prompts side by side. Check first-attempt journal codes and event values. Rerun all gates. With consent, pilot on unseen learners. Check discrimination, distractor selection, item difficulty, completion time and delayed transfer by population. Investigate poor performance before reuse. Keep approval separate from empirical calibration.

CI stores option-audit.json alongside teaching.json. Never give that keyed artifact to blind solvers. An automatic pass verifies consistency and presentation only. Strict academic clearance still requires the independent ledgers, both edition assignments and complete mapping.

## 1.8 option review and source selection

1. Confirm exam date against the [issuer](https://www.isc2.org/certifications/cissp/cissp-certification-exam-outline). Review current and April 15, 2027 objectives separately. Record the exact subtopic, jurisdiction and applicable edition. A domain match alone earns no credit.
2. Prioritize [days without notes](../../quality/COVERAGE.md) and terms with no result in quality/term-screen.json. Search official terminology plus the distinguishing condition in the scenario. Read adjacent clauses and exceptions in the applicable standard. Discard unrelated hits, superseded requirements and summaries that omit the qualifier. Keep licensed text private. Write an original distinction with URL, section, checked date and term-definition binding in readings.json. Recheck when either side changes.
3. For each displayed option require option_sources indexed by its raw choice key. Each entry needs url (HTTPS), section, edition, accessed (ISO date), rendered (exact learner label) and claim (why it fits or fails given a specific fact). Verify every passage directly. Record a counterexample that would make the nearest alternative correct. If two options survive, repair the stem and repeat the blind review. A valid data shape cannot assess whether a citation entails the claim.
4. Check 100 lesson rows with python3 tools/coverage.py. Regenerate using --write after checking changes. quality/author-check.txt is an author regression fixture only. Keep it and keyed reports away from blind solvers. Do not treat duplicate concept exposure as independent evidence. Block academic promotion while either review queue is open.

## Author audit · 1.9.0

Use python3 tools/academic.py to compare the source-order term pairs with 1,000 retrieval keys. For each day quality/author-check.txt contains .10 to .13 and quality/transfer-check.txt contains .14 and the reserved case, separated by vertical bars. These are author records, including replays of earlier work. Keep them out of unkeyed review packets. The option export records the method and preserves the actual key and rationale.

For each edition open the [mapping register](../../quality/EDITION-REVIEW.md), read the issuer examples against the prompt and test the learner explanation against the evidence column. Mapped means there is a teaching exercise. Record gaps at the example level before signing anything. The glossary shows author comparisons. Follow the linked section for its stated subject and obtain additional authority for adjacent terms, applicable law and context. Do not generalize product behavior to all implementations.

## Passage review, 2026-12-29

Use quality/passages.json only for comparisons actually checked against a named reading. Each reviewed day binds all 16 items and the lesson, including each of five reusable concept distinctions and six decisive facts. In the keyed option export read the case constraint, the exact rendered choice and its distinction together. For retrieval prompts compare both directions with the actual text. Inspect exceptions and potential multiple correct answers, even where the stored key agrees. A distinction may be a reasoned application of a source. It is not a separate independent ruling on every use.

The search candidate file stores locators from the December 29 retrieval, shared vocabulary and term bindings. L indicates a retrieval line and P a zero-based PDF page in that retrieval. They can drift. Search again on the exact term, read the surrounding section and confirm document status, edition, jurisdiction and relevant exceptions. Discard unsuitable leads. No matching word, digest or populated field establishes correctness.

The issuer check stores education.revision of the heading after removing its number and joining wrapped lines with spaces, plus the one-based PDF page for the upcoming edition. The web outline uses task numbers. External rows have no teaching claim. Compare the current issuer text manually on every content revision. Re-evaluate every affected lesson if examples move even where headings match. The local check validates content revisions, not live web availability. Never regenerate evidence merely because a test reports drift.

Review priorities across the two editions

| Task | What must be demonstrated beyond recognition |
|---|---|
| 1.3 | Show ongoing oversight after an acquisition, including a new owner and a dated tolerance check. |
| 1.12 | Recalculate the behavior measure with changing participation and explain whether an observed difference supports improvement. |
| 2.5 | Reconcile a device retirement with unsupported software and a hold on associated records. |
| 5.1 | Trace both building and system access through grant, review and removal. |
| 5.6 | Test a valid authentication with an unauthorized operation in each deployment model. |
| 6.4 | Reconcile a partial retest with the scope of the finding in the audit report. |
| 7.8 | Justify maintenance priority using exposure and documented evidence after the fix. |

Independent review still requires a separate qualified reviewer, original blind response, passage and counterargument per displayed option, and a separate scope determination. The AI author cannot supply independent identity. Leave unresolved entries open.
