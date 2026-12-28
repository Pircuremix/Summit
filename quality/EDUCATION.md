# Summit education workflow

## Definition of done

A day teaches a decision, rehearses vocabulary in both directions, tests transfer, and asks for an artifact a colleague could verify. A checkpoint measures prompt completion. Delayed success on a different form provides stronger evidence of retention. Application in a simulated decision remains self-assessed. Keep these outcomes separate. Never estimate the scaled exam score.

## Before writing

1. Read AGENTS.md, quality/PLAN.md and the effective profile. Verify the two issuer outlines, transition, policies and the relevant standard editions. Log scope by task and specific examples. A domain weight informs practice mix, never the amount of proof required.
2. Trace an objective to a day, its five concepts, both cases, lab, field decision, prerequisites, source and all dependent IDs. Assign missing examples to an open gap with an owner and required evidence. Check cross-domain dependencies and the exam date on both sides of the change.
3. Write the learner outcome as an observable decision under a constraint. Use fictional, defensible situations. Supply one concrete example for each term and a counterfactual that changes the best choice. Teach the reason a tempting alternative would work elsewhere. Check accessibility, assumptions, roles, units, jurisdiction and wording. Keep operational attack instruction outside the course.

## Learner loop

- Start from memory. Retrieve a prior concept, predict a decision and save the reason in the lesson note before expanding explanations.
- Compare each term with its application. Explain the constraint, choose a responsible actor and specify a piece of evidence. Use the Notebook to preserve the worked decision and counterexample.
- Attempt both cases and one direction of each concept. Record confidence before answering. Contrast mistakes with the correct example. Retry misses, then test the reverse direction later in Review. A same-session correction is practice.
- Every seven lessons mix older cases with recent work. After day 100 use both retention review and open practice. For a confident error resolve the mistaken pair first. Keep historical attempts and first-try scores visible.
- For an application exercise grade yourself on three observable statements. State the constraint, an action that addresses it, and a result someone else could inspect. If any is missing, revisit the relevant example and try again without the model. A saved note alone earns no mastery credit.

## Editorial loop for every revision

1. Run the automated audit. Reconcile all 100 day records, 500 pairs, 1,200 identities, 4,800 option bindings and numerical fixtures. Inspect every warning in Studio. Prioritize contested keys, safety and regulatory claims, high-confidence errors, and revised sources. Use only consented aggregates.
2. Export unkeyed prompts with python3 quality.py --blind. Split assignments by domain and rotate reviewers across cases and vocabulary. A qualified independent solver records the chosen literal option, reasoning, confidence and source locator without the key. Preserve the initial response. Never send the solver the keyed report, course source or Studio view.
3. Compare to the frozen revision. Examine every rejected option against the exact constraint. Explain when it would be right, check for a second defensible option and independently recompute numbers. Flag disagreements for adjudication by a different reviewer. Do not publish disputed items as approved. Collect reviewer, source URL, pinpoint, rationale and specific alternative explanations in the review ledger. No fabricated signoffs or copied exam material.
4. Inspect task depth separately in each edition. For each example verify instruction, unaided recall, application, evidence and feedback. Add missing teaching before counting a task as complete. Record independent signoff for each task and edition. Scope must be revisited on every issuer revision.
5. Compare history identity before locking. Changes to IDs, stems, options or answers require a migration. Reopen evidence on changed feedback or source bindings. Run strict and ordinary quality gates separately. Only strict success plus verified independent editorial signoff permits an approved course. A supplemental software build must disclose every outstanding count.
6. Review PR and CI evidence, test the installed package, restore and rollback. Inspect final GitHub attestation, published digest and release tag. Reopen failures with the smallest synthetic case. Record changes in quality/STATUS.md and CHANGELOG.md.

## Learning research

The IES practice guide in sources.json, recommendations 1, 2, 5 and 7, informs distributed practice, worked examples, retrieval quizzes and explanatory questioning. Timing and mastery cutoffs in Summit are product heuristics. Evaluate them against delayed alternate-form accuracy and scenario performance in a consented study before making efficacy claims.

## Current tooling and evidence fields

Use python3 tools/review.py --blind to create the shuffled solver packet without sequential IDs. The code is the question digest. CI publishes it in unkeyed-assignments. Keep the keyed teaching.json in editorial-evidence separate. The legacy quality.py --blind output includes IDs and is for compatibility testing. Map solver codes back through the revision field in teaching.json. Use the priority list to allocate review workload. Case and vocabulary items need different evaluation even when they use the same concept.

Each quality/reviews.json entry keyed by stable item ID needs the fields from PLAN.md plus lesson_revision, blind_answer, ambiguity and decision. Decision must be approved and the initial answer must match. An incorrect initial answer requires investigation and a fresh independent solution. Keep the dispute record in the issue. Distinct rejection reasons are required. Never copy a generic rejection to every alternative.

For quality/scope-reviews.json use the exact effective-date/task key in teaching.json. Record revision, source, reviewer, section, subtopics, instruction, retrieval, application, feedback, exceptions, gaps and decision. Cite the official section and map each example to evidence. Describe any exclusions explicitly. Gaps is an array. Only a mapped row with empty gaps and an approved decision may count. Until resolved, keep open findings on the issue and omit approvals. The machine checks field presence and revisions. It cannot establish reviewer qualifications or factual truth.
