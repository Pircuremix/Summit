<img src="summit.svg" width="88" alt="Summit">

[Start here without chat history](docs/START.md) · [All screens](docs/PRODUCT.md) · [Decision memory](docs/MEMORY.md) · [File register](docs/INVENTORY.md)

For direct tutor startup use `env SUMMIT_TUTOR=1 ~/.local/bin/summit`. Review shows evidence for each day. Practice includes an experimental adaptive timed rehearsal with unused routine scenarios. See [model boundaries](docs/education/MODELS.md).

# Summit • CISSP

A local Linux study application for a self-paced 100-day course. Independent of ISC2. Software releases and content review have separate status. The study pack is supplemental and still under editorial review.

## Adaptive tutor

Select **Start adaptive tutor** on Today, Practice or Review. Click an answer or press 1–4. A correct response advances immediately. Expand Previous answer for the reasoning. After a miss, compare the explanations, then press Enter. Answer two short questions on the distractor and the right concept, then try the original question with reshuffled choices. Pause and choose Resume tutor to pick up where you left off. End tutor is under Why this question.

Each answer contributes to normal statistics, goals, spaced review and first-success XP. Lesson checkpoints and reserved assessment results stay separate. The model trains locally from your history. Practice uses Summit's original questions. It cannot reproduce the issuer's proprietary CAT, scoring or live items. For forward-only practice choose the timed rehearsal. See [model and verification](docs/education/adaptive-tutor.md).

## Platform 3.0

Run `env SUMMIT_PROFILE=fresh ~/.local/bin/summit` to create or reopen a local study profile. Use another new lowercase name to start again. Close Summit and launch normally to return to the default account. Named profiles disable folder sync. Open Practice for the decision workshop or press Ctrl+K and type “tutor”. [Remaining work](docs/OPEN.md) · [Student test protocol](TESTING.md) · [Question design](docs/education/ACADEMIC.md)

Use Practice → Practice leadership decisions for eight situations or open a lesson for two additional cases. Review separates first attempts from retries. [Academic audit and review instructions](docs/education/ACADEMIC.md). Back up learner records before upgrading and upgrade every sync peer together. Older builds cannot interpret new .12 and .13 attempts. After recording these, preserve the current database and replicas for forward recovery. For rollback, use only an isolated pre-upgrade snapshot with sync disabled.

[Teaching guide and progress on the 20 educational goals](quality/ACADEMY.md). Open Course for guided seminars, Notebook for hospital decisions, Practice for example sets and Review for flashcards and the reserved assessment. Save the latter for day 99. Its first choices are recorded in journal history.

Open **Library → Book labs** for the optional [personal reading plan](quality/BOOKS.md). Log the total correct from both chapter ranges in Notebook. A new score appends one line to the editable journal. The latest valid line counts. Editing, restoring or merging notes affects the displayed result. No book files are needed to use Summit’s original course.


**Upgrading from before the rename** · Close all clients, copy the entire data directory to private storage and use the verified install below once. Old launchers have the former signing identity. Keep synced clients on the same major version. The menu launcher uses the browser by default. Use the release asset for the compiled panels and native window.

- Open **Expedition** for daily practice, trophies, review priorities and XP notifications. Use **Insights** for session reports, domain mastery, confidence and retention. Studio contains answer keys.
- Press Ctrl+K or ? for actions and focus mode, / for lessons, 1–4 to answer and Enter to continue. Letter shortcuts are listed in Actions and can be disabled in Expedition. Open **Notebook** for a split lesson, selected passage, personal notes and glossary.
- For the optional Linux desktop window install WebKitGTK 4.1 and run `env SUMMIT_NATIVE=1 ~/.local/bin/summit`. For a conservative browser launch use `env SUMMIT_SAFE=1 ~/.local/bin/summit`. The native shell is experimental.
- Recovery provides snapshot creation and non-destructive merge. For full restoration see [RECOVERY.md](RECOVERY.md).
- For optional encrypted exchange use a **new** private SUMMIT_SYNC directory, install age and set SUMMIT_AGE_KEY to the private identity file and SUMMIT_AGE_RECIPIENTS to the space-separated age1 public recipients of every device, including this one. Set both on every device. Back up keys separately. Existing plaintext folders are not converted.

[Requirements](REQUIREMENTS.md) · [Architecture](ARCHITECTURE.md) · [Quality](QUALITY.md) · [AI handoff](HANDOFF.md) · [Limitations](KNOWN_ISSUES.md)

## CachyOS / KDE Wayland

Requires Python 3.12+, tar and a default browser. Install the GitHub CLI for verified updates. Launches a private local server and opens the browser at the desktop scale. Keep its terminal open during study. Ctrl+C ends the server. No Python dependencies are required at runtime.

```fish
sudo pacman -S --needed github-cli python
gh auth login
gh release download -R Pircuremix/Summit -p summit-linux.tar.gz
gh attestation verify summit-linux.tar.gz -R Pircuremix/Summit --source-ref refs/heads/main --deny-self-hosted-runners --signer-workflow Pircuremix/Summit/.github/workflows/check.yml
```

After successful verification run

```fish
tar -xzf summit-linux.tar.gz
cd summit
sh install.sh
```

Open Summit from the KDE application menu or run ~/.local/bin/summit. For the first upgrade from 0.1.0 install the new release this way once. Existing progress is retained. For standalone use from the extracted folder run ./launch. The CLI can be omitted for offline operation with a separately trusted copy.

The launcher checks GitHub Releases for newer versions. It requires GitHub CLI verification against this repository, main branch and build workflow before extraction. It then runs local checks and promotes by atomic rename. Unavailable or unverified updates leave the installed build active. Updates trust this repository’s maintainers and GitHub Actions. The installed bootstrap stays in place. Reinstall if bootstrap changes are announced. Run env SUMMIT_OFFLINE=1 ~/.local/bin/summit to skip downloads or env SUMMIT_BUNDLED=1 ~/.local/bin/summit to bypass the cache and return to the originally installed version. Cached versions live under XDG_DATA_HOME/summit/releases or ~/.local/share/summit/releases. Back up learner data before restoring.

## Workspace

Today shows the next lesson, any paused checkpoint, the review queue and a configurable daily answer target. Use / to search the course, 1–4 to answer and Enter after feedback to advance. Settings controls text size, dark or light mode and backups. Practice offers saved questions, short sets and unlimited draws. Timed rehearsals resume with the original deadline and option order.

Statistics compares the last seven days, 30 days or all attempts. First try uses each question's earliest answer inside that window. Retry includes questions missed on the latest attempt. The activity plot uses local calendar days and shows up to 30 days. Goals includes separate rolling 24-hour and seven-day challenges.

See the [20 application acceptance criteria and architecture](quality/APPLICATION.md).

## Your first week

Start with Today. Write the decision before reading the distinctions. Complete the case and five recall prompts, retrying every miss. Explain the strongest alternative in your own words. The journal preserves your predictions. Start subsequent sessions with Review. For transfer, ask what changes if the business cannot tolerate an outage. At the end of each week, try ten mixed cases and revisit your two weakest domains. Run the ten optional labs when their lessons appear. After day 100, keep reviewing due cards and practice with independent official questions.

Choose your target date in Library. April 15, 2027 changes domain labels, weights, timed practice length and 16 paired field exercises. Each of the 61 mapped tasks has a prompt for each edition. The 100-day core is shared. Both outlines are linked there. Official exam scope takes precedence. Objective 3.7 requires external reading. Subtopic coverage and independent answer review remain incomplete. See sources.json for official books, references and standards. No exam dumps, proprietary books or recalled items are included.

## Local data and sync

Before upgrading, close Summit and copy the entire ~/.local/share/summit directory (or SUMMIT_HOME) to private storage. Summit imports existing events on launch. It stores progress and session state in cissp-v1.sqlite3 and mirrors events to cissp-v1/*.json. Both formats are plaintext. Never sync a live database.

Use Settings → Export backup for a portable JSON copy. Merge backup accepts up to 64 MB for the same course. It combines records and bookmarks. An existing local session and preferences take priority. On a fresh installation, restore before starting work to recover those settings and the session. Conflicting record IDs abort the merge. Wait for the saved indicator before closing. A sync warning means the local database may be ahead of the folder. Check permissions, space, hard-link support and damaged JSON files, then reload. Keep a copy of any damaged files for diagnosis.

Folder sync shares answers, notes, date, lab results and completed days. Live sessions, saved questions and settings remain local. Use a private folder with a trusted sync provider on both computers to enable exchange. Example for fish after configuring your provider:

```fish
set -Ux SUMMIT_SYNC "$HOME/Sync/Summit"
```

Reload to merge. Each event is a separate immutable JSON file. Back up both stores. Deleting a file on one device does not delete replicas. Never put secrets in notes. No account, analytics, hosted sync server or mobile app is included.

## Quality checks

See TESTING.md. Run npm ci --ignore-scripts and npm run check with Node 24 before browser tests. Run python3 -m unittest -v and node journey.js. For a browser check install Playwright in a development virtual environment, run python3 -m playwright install chromium and python3 smoke.py. Install poppler-utils for pdftotext. Run python3 monitor.py online to check both outlines for dates, weights, listed task IDs, format markers and review deadlines. See AGENTS.md for promotion rules.

## Study evidence

Open Goals to track coverage, first-answer accuracy and correct recall on separate days. Each domain offers a ten-case challenge. Cases and prompts count separately. One day contains two decision scenarios with different best choices, five term pairs and a seven-item checkpoint. An older completion remains credited. The newer scenario can be attempted through Practice or a lesson replay. Timed sets sample cases without replacement and use fixed lengths. Real exams have adaptive stopping and different scoring.

The reading link under an answer identifies the exam objective and a related NIST control for application. This is context, not a quotation or an endorsement of that item's key. Incident summaries link to primary accounts. Reflection highlights terms you used and offers worked reasoning. It does not assign a semantic score to prose.

## Adding a course

Read quality/PLAN.md and quality/PACKS.md. The included course is CISSP. A second trusted pack is selected at launch with SUMMIT_COURSE. No student events are shared between course identities.

## Maintainer checks

Run python3 quality.py to detect unreviewed changes to locked content. Use python3 quality.py --blind to export questions without marked keys and python3 quality.py --strict for editorial clearance. See quality/STATUS.md for limitations. Save a private progress backup before using an older build. Version 1.0 cannot read new .11 answer events or new lab results. Restore a pre-upgrade backup into a separate SUMMIT_HOME and disable folder sync when using 1.0.

## Applied study

Use Library → Objective map to pick a task, open a lesson or drill its cases. Use Recall without choices to type five terms and practice any misses. These warm-ups are temporary and unscored. After making a prediction, select **Save & study concepts**. Expand examples, then use **Apply it** to solve a fictional workplace decision. Write your reasoning in Notebook before checking the action and evidence. The edition-specific prompt follows your Library exam date. After a miss, check when your chosen answer would fit. Use **Review** for reverse questions after 24 hours and cases from completed lessons. Insights → Retention separates vocabulary from cases. See [education workflow](quality/EDUCATION.md) for review criteria and limitations.

## Study with the knowledge base

Open **Library → Explore concepts**. Search a term, expanded abbreviation, lesson number such as Day 87, objective or publication. Filter by domain or the last missed direction. Every entry connects to the two vocabulary prompts for that term, the lesson, Notebook and a related decision. A quiz review offers the same reading path. Practice sets still use the original IDs.

After predicting an answer, select **Save & study concepts**. Read the mechanism, answer the changed assumption aloud and compare with the worked response. Follow the reading trail for the relevant standard and a print-page starting point in the Official Study Guide, 10th edition. Under **Study with the official books**, open the public publisher samples in a browser. The app does not bundle proprietary publications. Use the effective issuer outline for the exam date. Page assignments are based on the contents, not full-book verification. See [source workflow](quality/RESEARCH.md).

Open Library → Browse incidents to search the 100 reports. Identify the decision owner, write a response in Notebook and compare your test with the worked example. Distinguish the source account from the suggested action. All hospital records are fictional.

## Apply the lesson

Use practice to distinguish five decisions per day. After answering, open **Check the four choices**. State the fact that rules out your closest alternative, then try another decision without looking. Check [daily coverage](quality/COVERAGE.md) and [evidence limits](quality/STATUS.md) before relying on results. The bank is original supplemental practice.
