# From source to lesson

## Start a review

1. Confirm the exam date, jurisdiction and exact objective against the issuer. Read the current and announced outlines separately. Diff changed examples, effective dates, exam rules and errata. Do not treat an unchanged task ID as unchanged content.
2. Use the ISBN and publisher edition to locate the book. Prefer publisher sample chapters and authorized personal or institutional copies. Compare table of contents, title page and errata. A page listed in a contents file is a reading target. It is never proof of a claim. Record unavailable text as unread. Never upload licensed books, access codes or learner accounts to Git or CI.
3. For an official practice chapter answer privately before consulting the explanation. Record only the skill tested, assumptions, decision criterion, locator, disagreement and an original teaching example. Do not copy question text, key order, figures or answers. Avoid recalled exam material. Keep the benchmark separate from the scored bank.
4. For each day retrieve the linked primary source and check the precise section in context. Identify whether it is normative, explanatory, historical or specific to a jurisdiction. Inspect supersession notices. For a conflict, use the issuer for scope, the governing authority for obligations, and the applicable standard or maintained specification for technical behavior. Document unresolved conflicts and suspend affected approval.
5. Write an explanation of the mechanism, a limiting case, a cross-lesson connection and a question a learner can answer without cues. Ensure the worked response addresses the actual question. Check all five definitions and examples, both directions and the two case decisions. Follow EDUCATION.md for independent assessment. Author research cannot approve its own content.
6. Run python3 tools/research.py to export the inventory and python3 tools/research.py 24 to focus on one day. Hand off the affected day revision, question IDs, supporting sources, edition, cited section and an original paraphrase. Preserve earlier decisions on the issue. A reviewer must verify factual support for every item separately. After changing source or teaching text, recompute the report, inspect the diff, invalidate stale evidence and run both quality gates, browser tests and release checks.
7. Before every release revisit the issuer pages, publisher listings and latest source revisions. Record actual access and changes in the PR. Treat missing sources as open defects. The software can test completeness of bindings and evidence fields. It cannot establish that the prose is true.

## Record of access · 2026-12-28

Reviewed the public Wiley chapter 1 excerpt for the Official Study Guide, 10th edition, ISBN 9781394254699, including the distinction between integrity, origin and repudiation. Consulted the publisher contents pages for reading starts across the guide. Reviewed sample Domain 1 exercises in the Official Practice Tests, fourth edition, ISBN 9781394255078, including continuity priorities and assignment of responsibility. These previews are neither complete books nor live exam forms. The practice sample informs the method of asking for decisions under constraints. No proprietary items are imported.

Use each chapter locator as a starting point in the matching print edition. A nearby section can supply background without naming the specific technology on the card. Digital editions may paginate differently. The 2027 track also requires the revised outline. The current study guide cannot establish coverage of all later additions.

## Reproducible checks

CI emits research.json in editorial-evidence. Each assignment binds a lesson revision to its two cases, ten vocabulary prompts, cross-reference, technical locator and guide chapter. A publication can be contextual without supplying a definition for every option. The export intentionally confers no certification.

On a research machine run python3 tools/research.py --check to collect public response status and byte hashes. A day number limits the probe to that lesson and publisher samples. No document or private progress is uploaded. Compare the observations with a retained previous report. HTML hashes can change for cosmetic reasons. Review redirects, unexpected media, revised text or unavailable pages manually. Review important sections even when hashes agree. Check local rules for any compliance example and do not treat summaries as legal advice.

For each new source record the claim, edition, pinpoint, authority, access class, independent reviewer and conflict resolution in the review issue. An authorized reviewer may consult a licensed copy privately. Retain only original notes and bibliographic locators. Use the independent ledger for approved item evidence. Never infer approval from the reading assignments.

## Personal editions · 1.3.0

Read [BOOKS.md](BOOKS.md) for the subsequent full-edition structure check and limits. The new review targets supersede the earlier contents-only assignments. Confirm changes against the private copies locally before revising locators. Do not treat question counts as evidence of validity.
