# Summit · Start here without chat history

Summit is a private-by-default, offline Linux study application. The first course is CISSP. The learner wants to open one question, answer it and let Summit sequence instruction, correction and retention practice. A flexible 100-day course, practical assignments and achievements provide structure. The goal is understanding and delayed application as well as exam preparation. Prefer a simple keyboard-friendly interface to exposing every model.

The first deployment target is CachyOS x86-64, KDE Plasma on Wayland, 4K at fractional scaling, with a browser fallback. Test mixed monitors, scaling and restart on physical hardware before claiming support beyond virtual CI. Keep the project name Summit and the repository Pircuremix/Summit. Maintain future course and client isolation. No phone app or recurring personal assistant task is requested. Never publish the learner's original books, answers, exports, credentials or private machine details.

## Recover the project in order

1. Check [agent rules](../AGENTS.md), [handoff](../HANDOFF.md), [state](../PROJECT_STATE.md) and [change memory](MEMORY.md). Compare remote main, open PRs, latest tag and release job. Local HEAD can differ from GitHub. Check git status and preserve unrelated work.
2. Read [product behavior](PRODUCT.md), [model definitions](education/MODELS.md), [academic process](education/ACADEMIC.md) and [system contracts](operations/SYSTEM.md). Use the [file register](INVENTORY.md) to locate code. [Requirements](../REQUIREMENTS.md) covers the earlier 75 software goals. [Education register](../quality/ACADEMY.md) covers the earlier teaching goals.
3. Run python3 quality.py and python3 quality.py --strict separately. Record both. A successful installer cannot clear the course. Start with issues [15](https://github.com/Pircuremix/Summit/issues/15), [16](https://github.com/Pircuremix/Summit/issues/16) and [17](https://github.com/Pircuremix/Summit/issues/17) for academic work. Check current status before relying on an old note.
4. Confirm the relevant tests using [TESTING](../TESTING.md). Reproduce the issue in an isolated home. Work from main on a branch with a linked issue. Read the previous release logs and the affected files. For course work review issuer changes, including the future outline and exam policies.
5. Follow the update protocol below. Publish via PR. Compare merged tree, tag and downloaded release archive, verify its attestation and installation, then record evidence in the PR. Avoid recording a future release as successful in its own commit.

## Every update

- Write the actual behavior and exceptions in the affected handbook chapters. Edit HANDOFF.md and CHANGELOG.md. Append to MEMORY.md using a new heading with version, middle dot and summary, followed by the five bold fields from the previous entry. Corrections append and identify the superseded decision. Keep evidence reproducible. Never include private reasoning, chat transcripts or personal data.
- Stage intended paths including new files. Run python3 tools/handbook.py --write and stage docs/INVENTORY.md. Run the checks, commit and run python3 tools/handbook.py --base origin/main from a branch with full history. Rebuild the inventory after any further change. Resolve concurrent updates by preserving both memory entries and regenerating the register.
- Every verify job recomputes the inventory and checks chapter links, route headings and icon parity. PR and main push jobs also compare the committed range against the base. The PR is the unit of change. A failing gate blocks publication through the normal workflow. Enable required status checks and prohibit direct main writes in repository settings to prevent merges too. Automation checks structure and drift. A reviewer must verify the text is true.
- If something fails, preserve redacted logs, repair the cause, repeat affected and full checks, and document remaining limitations. Never amend an already published tag.

## Decision precedence

The latest authorized product requirements govern intent. The released tree and verified runs establish delivered behavior. The new handbook supersedes earlier implementation notes where dates conflict. Historical entries are records of their release. Treat roadmap prose, proposed model settings and targets as hypotheses until independently verified. No study score is an ISC2 result.

## Reproducing the 2.9 baseline

Run python3 tools/integrity.py for the cross-pool index and python3 quality.py --strict for the independent evidence boundary. Keep keyed files away from blind solvers. The current release adds practice IDs, so check [recovery](operations/SYSTEM.md) before changing versions.

## 3.0 recovery path

[Open work and merge audit](OPEN.md) → [Student verification](../TESTING.md) → [Item design](education/ACADEMIC.md) → [System recovery](operations/SYSTEM.md). Check latest release, PRs, issue state and ahead counts before changing these records. Do not infer an unmerged feature from a branch name.

## 3.1 learning evidence

Start with [daily results](../quality/COVERAGE.md). Follow the [academic protocol](education/ACADEMIC.md) before interpreting a source pointer or author response as evidence.

## 3.2 evidence

Read the [edition table](../quality/EDITION-REVIEW.md) beside the [daily report](../quality/COVERAGE.md). Follow the academic protocol before attributing coverage to any topic.

## Passage review

Use the [source report](../quality/PASSAGE-AUDIT.md) for named authorities, section locators and the current queue. The author packet contains assessment answers and must stay outside the blind review workflow.
