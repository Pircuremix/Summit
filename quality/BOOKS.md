# Personal reading plan · 28 December 2026

Choose the [current outline](https://www.isc2.org/certifications/cissp/cissp-certification-exam-outline) for exams before 15 April 2027. From that date use the [revised outline and transition guidance](https://www.isc2.org/insights/2026/11/cissp-exam-outline-update). A book that mentions an earlier standard can still explain a useful principle. Verify current policies, technical recommendations and laws with their governing authorities. Use the exam date selector in Library.

## How to work a lesson

1. Take the 40-item diagnostic in the introduction to the Wiley guide before starting. Write down your least certain domain and predict which type of decision will cause difficulty.
2. Open the lesson reading trail. Look up the heading in your own 10th edition. Explain the mechanism from memory. Compare the same objective in Destination CISSP. Where the two explanations differ, identify the assumed service, decision owner or constraint. A heading is a starting point, sometimes for the wider principle.
3. Answer the book lab teach-back prompt without looking. Compare your explanation. Work the assigned chapter ranges in the indicated editions, including any shared scenario that precedes a range. Treat unfamiliar topics as previews. The first range is general domain reinforcement and can cross chapters. The second follows the practice book's domain numbering.
4. Check both answer explanations and discuss why the strongest alternative fails. Enter the combined number correct once both ranges are finished. Use the journal for original reasoning and reference numbers only. For example, record the missed distinction, the deciding fact, and a workplace example where the opposite choice would be right. Journal lines such as `[Books 1] 9/12` update Library totals. Keep scores private. No incremental XP or simulated pass prediction is awarded.
5. After two more lessons, return to missed sets in Library. Solve the decision before rereading your notes. Retry the whole range to update your score. A week later, apply the same rule to a different scenario. Retain uncertain correct answers for that review too.
6. Keep chapters 9–12 of Official Practice Tests separate. Use one 125-item form at each quarter milestone or save all four until after the course. Review by domain, time pressure and confidence. These are fixed practice forms. Use the actual outline for timing and format.

## Edition decisions

The private comparison included 20 files. Multiple formats of one edition count as one editorial source. Title pages, publication data, text searches and structure checks support this triage. They do not establish accuracy of every passage.

| Edition or group | Files | Use |
|---|---:|---|
| Wiley Official Study Guide 10e and Official Practice Tests 4e, 2024 | 2 | Primary companions for the 2024 outline. Print headings and question counts matched against the EPUBs. |
| Destination CISSP, 2024 revision | 1 | Second explanation by objective. Check context before applying a simplified rule. |
| CISSP For Dummies 8e and The Last Mile, updated 2025 copy | 2 | Introductory explanations and late retrieval. Both discuss the 2024 changes. |
| Ted Jordan, CISSP Exam Guide, September 2024 | 1 | Secondary worked examples. Publication date alone does not confirm complete alignment. |
| Cert Guide 5e early release | 1 | Unedited draft with incomplete material. Do not resolve conflicts from this version. |
| Cert Guide 4e and CISSP Passport, 2023 | 4 | PDF and EPUB pairs. Use for stable principles and alternate explanations. |
| CISSP Exam Certification Companion, 2023 | 1 | Additional private drills only. Check each disputed key against primary guidance. |
| All-in-One 9e and For Dummies, 2022 | 2 | Background examples from an earlier exam window. |
| CBK Reference 5e and 6e | 2 | Historical terminology and domain context. Check newer terminology and revisions. |
| Official Study Guide 8e and Official Practice Tests editions 1–3 | 4 | Legacy explanations and extra practice. Do not combine repeat items into a readiness estimate. |

## Verification for maintainers

Run `python3 tools/book_check.py GUIDE.epub PRACTICE.epub` privately with compatible Wiley files. This reads the two known EPUB layouts locally, verifies ISBNs, chapter counts, answer counts and page headings, and emits no prose from the books. Other formats need separate inspection. Never add copies, extracts, proprietary items, access codes, keys or personal records to Git or CI. Use only bibliographic locators and original lessons. Compare any new edition before changing ranges. Preserve the journal parser for old score formats and version the prefix if a range changes. The unit suite verifies 420 and 807 distinct chapter/question pairs with no gaps or repeats. Full forms and the introductory diagnostic are optional and unscored by Summit.
