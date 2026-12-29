# Summit release inventory · 3.0

## GitHub reconciliation

On 2026-12-28 before this release, main was 391718a1824b769230f48c18a156aca1cd8b09fd (v2.9.0). No open PRs. Each previous branch had zero commits ahead. Retained branch names do not indicate a missing merge. Behind counts at that baseline follow.

| Branch | Behind main |
|---|---:|
| academic/integrity | 1 |
| app/studio | 43 |
| education/book-companion | 15 |
| education/clinical-practicum | 12 |
| education/field-practice | 20 |
| education/incident-clinic | 10 |
| education/knowledge-library | 17 |
| learning/adaptive-focus | 7 |
| platform/finish-verification | 24 |
| platform/foundation | 28 |
| platform/living-handbook | 3 |
| preview | 54 |
| quality/evidence-gates | 51 |
| study/paired-cases | 48 |

The seven existing issues below track evidence and continuing improvements. [Issue 25](https://github.com/Pircuremix/Summit/issues/25) tracks the 3.0 release. Check [live PRs](https://github.com/Pircuremix/Summit/pulls) and [issues](https://github.com/Pircuremix/Summit/issues) each time. Confirm the released SHA against the latest verification run.

## Remaining work and exit conditions

| Track | Implemented boundary | Outstanding work |
|---|---|---|
| [5](https://github.com/Pircuremix/Summit/issues/5) | Typed client and virtual Wayland tests | Physical CachyOS, Plasma, NVIDIA, dual 4K at 1.7 scaling, HDR, sleep and monitor changes. Verify file transfer and external links in native mode. Complete independent screen-reader and accessibility review |
| [7](https://github.com/Pircuremix/Summit/issues/7) | 100 lessons, two date profiles, 61 of 62 numbered mappings | Review every example and edition transition, keep 3.7 external, measure prerequisite depth, grade practical work independently and expand edition-specific material |
| [15](https://github.com/Pircuremix/Summit/issues/15) | Both banks locked and each choice checked | Independent blind and passage-bound review of 1,500 routine and 100 reserved questions, all options, two overlap pairs and 124 edition rows. Replace stale historical counts in future issue updates |
| [16](https://github.com/Pircuremix/Summit/issues/16) | 500 concept pairs | Verify 295 provisional reference matches and 205 research leads. Expand to 2,500 concepts with tested migrations and finer prerequisites. Keep private originals out of Git |
| [17](https://github.com/Pircuremix/Summit/issues/17) | 100 incident bindings, 16 decision variants and 500 cases across both pools | Verify primary accounts in context, expand independent management and qualifier problems, grow to 5,000 routine and 500 reserved questions without counting generated drills |
| [21](https://github.com/Pircuremix/Summit/issues/21) | Handbook, generated file register, tutor and performance probes | Sustain doc accuracy, validate spacing and difficulty against learners, estimate discrimination, compare alternate schedules, test workload planning and validate delayed learning outcomes |
| [23](https://github.com/Pircuremix/Summit/issues/23) | Targeted correction, workbench and scenario rehearsal | Independent case review, measure diagnostic accuracy and demonstrate transfer to unseen situations. Keep recall and scenario performance separate |

## Other engineering and operations

- S30 and S73 are partial in the [75-row register](../REQUIREMENTS.md). Complete the approved independent course package round trip only after strict approval. Keep the attested rehearsal separate. Physical hardware validation is still required.
- Confirm branch protections, review permissions, release key practices, dependency exceptions and third-party audit coverage with a repository administrator. No change to repository administration was made here.
- Measure long-duration use and target-machine performance. Test bounded history loading, large import and startup latency. Full native storage migration and paging remain future work. The current launcher uses Python and the native shell is experimental.
- Keep backups private. Local records are plaintext. Handle sync collisions explicitly. Named profiles are local only. A separate mobile client and cross-device UI are future work. Use default-profile folder exchange only with compatible peers.
- Validate another certification against its own updater, issuer, namespace, lab and edition rules before offering a course selector. Continue to test the synthetic pack.
- Expand beyond software simulation only with consented learner data. Verify actual navigation with keyboard and assistive technology, prolonged sessions, user outcomes and whether repeated exposures inflate apparent mastery. There is no measured probability of passing.
- See [limitations](../KNOWN_ISSUES.md), [academic objectives](education/ACADEMIC.md), [QA procedure](../TESTING.md) and [project memory](MEMORY.md). Review this inventory after each change. Mark an item complete only with linked evidence.
