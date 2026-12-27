# Summit maintainer handoff

Read README, CHANGELOG, sources.json and the current course before making changes. Treat student records as private. Never commit events or credentials. Keep preview and stable decisions separate. Only preview exists today.

## Research and review

1. Before each release, weekly and when ISC2 announces a change, check the official certification page, current outline, future PDF, exam policies and transition dates. Compare task numbers, examples, weights, format, languages and dates. Record date, retrieved URL, document revision, relevant section and impact in a PR. The weekly monitor checks only accessibility and markers. A failure requires investigation. Never bump the review date to silence CI.
2. Maintain a matrix of objective, subtopic, lesson, scenario, retrieval prompts, source section and reviewer. Current day mappings are starting points only. Prioritize missing subtopics and a distinct 2027 curriculum. Objective 3.7 remains external. Do not imply full coverage from domain counts.
3. Use approved public standards and licensed references. Link books. Reject recalled exam content, dumps and copied vendor banks. Author new situations with one decisive constraint and plausible alternatives. For each ID, record an independent blind solution, exact supporting passage reference, explanation of every distractor and ambiguity check. Recompute numerical answers independently. Flag unresolved disputes and withdraw affected items. Version changed IDs and migrate histories. Automated key checks cannot certify instructional truth.
4. Stable release requires independent SME approval for every item, complete objective mapping, accessibility and KDE testing, protected promotion branch, signed updates and restore drill. None of these signoffs can be invented. Review misses and confusing distractors from consented, anonymized feedback only. Never convert raw practice accuracy to a probability of passing.

## Teaching and extension

Each day has a decision, a written prediction, contrastive concepts, application, corrective feedback and teach-back. Include worked examples and measurable defensive exercises. Review misses immediately, then space successful retrieval and mix domains. Give XP for first successes, avoid streak penalties. Course rows use objective IDs | title | original case | five term=definition pairs separated by semicolons | rationale. First pair keys the case. Never reorder published rows or pairs without a migration. IDs use day.index, 0–4 forward, 5–9 reverse and 10 case.

For another certification create a separate course directory, versioned event namespace, domain and effective-date manifests, source registry, independent blueprint tests, stable IDs and labs. Extract the current CISSP constants, dates and UI strings into a loader before enabling the selector. Require the same editorial gates. The present UI serves one course.

## Sync contract v1

Use cissp-v1/<id>.json with random 32-character lowercase hexadecimal id, integer v=1, at in Unix milliseconds, kind, string key and value. See summit.valid for accepted values. Answers store the chosen text and item ID. Notes and exam date use latest (at,id), achievements use set union. Sort by (at,id) and deduplicate on ID. Reject collisions and unknown versions. Use atomic rename and an encrypted private transport. Test offline convergence, conflicting edits and restore before shipping another client.

## Delivery

Use focused branches, linked issue, PR with rationale, validation evidence, migration and rollback notes. Review the diff, run README checks, update CHANGELOG and VERSION. GitHub Actions can create prereleases from main. Promote a reviewed, tested SHA to preview by fast-forward only. Never auto-promote a failing build. Diagnose workflow failures from job logs. Revert by forward commit, preserve learner data and rerun checks. Track outstanding work in CHANGELOG. Scheduled checks do not constitute autonomous AI maintenance.
