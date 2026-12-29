# Delivery, state and failure behavior

## From launch to first answer

The [installer](../../install.sh) copies runtime files into ~/.local/opt/summit, links ~/.local/bin/summit and creates a per-user KDE entry. The [SVG](../../summit.svg) is an original book, mountain and star on a dark tile. It supplies the launcher, browser tab and sidebar. Native CI rasterizes its identical [desktop copy](../../apps/desktop/logo.svg). Edit both together. The first updated start migrates the old generic entry when the launcher path and Summit name match. A customized icon is preserved. A desktop shell may cache previous art.

The [launcher](../../launch) invokes [updater](../../updater.py) under a private umask. A filesystem lock serializes cache selection. Normal startup checks GitHub Releases. Before activation a candidate must pass attestation verification against the expected workflow and ref, archive path and type checks, version comparison and isolated Python tests. The download cap is eight million bytes. Existing databases receive an upgrade snapshot. Failed downloads leave the installed build usable. The explicit course channel has its own status, identity and attestation checks. See [release rules](../../RELEASE.md).

The [server](../../summit.py) opens a random loopback port with an ephemeral path, checks database integrity, rotates snapshots, starts the optional mirror worker and serves the study client. Never publish a launch URL. The optional Rust webview accepts only loopback and restricts subsequent navigation to the same origin. An ordinary browser remains the fallback. The bundled JS client is compiled from app.ts and ui/*.mts. React panels are built through Vite. Never edit generated modules by hand.

## Process controls

| Variable | Effect |
|---|---|
| SUMMIT_HOME | Private progress root. Defaults to ~/.local/share/summit |
| SUMMIT_COURSE | Trusted course slug. Different event namespace per pack |
| SUMMIT_OFFLINE=1 | Suppresses the application update request. Folder sync is configured separately |
| SUMMIT_BUNDLED=1 | Select the installed build instead of a downloaded release |
| SUMMIT_SAFE=1 | Disable updates, mirror exchange, native mode, direct tutor startup, enhanced panels and external course overrides |
| SUMMIT_TUTOR=1 | Prefer a new or paused tutor on startup. Saved exams take precedence |
| SUMMIT_NATIVE=1 | Request the native window if packaged |
| SUMMIT_SYNC | Private directory for immutable events |
| SUMMIT_AGE_KEY and SUMMIT_AGE_RECIPIENTS | Optional exchange encryption. Use a fresh directory and retain private keys separately |
| XDG_DATA_HOME | Changes updater cache parent. Explicitly choose SUMMIT_HOME to move progress |

## API and persistence

GET api/v1/data returns a course and event snapshot with state and revision. GET pending checks the outbox. GET snapshots lists available recovery copies. GET backup returns a plaintext private export. POST commit takes the expected revision, next state and events. POST snapshot rotates local backups. POST restore merges a compatible archive. POST recover imports a named local snapshot. Writes require same-origin JSON and use a 256 KB body limit except the 64 MB restore path. A stale writer gets a conflict. Preserve unsaved work before reloading.

SQLite persists append-only events and one current local UI state. Each answer records its stable question key and chosen text. Ratings reference the answer ID. Notes and journals are revisioned. The client materializes history, current notes, coverage and XP from events. Serialize writes and display progress only after acknowledgment. The tutor saves a miss and its correction plan together. The adaptive exam stores edition weights, remaining order, deadline and results. The plan and UI preferences are local. Read the [sync contract](../../packages/sync/README.md) before implementing another client.

Use [recovery](../../RECOVERY.md) for failures. Do not open real records in a fixture. Before downgrading, end adaptive examinations. An older build can interpret the remaining pool as fixed practice. No SQLite or event migration is introduced here. Snapshot rotation is local redundancy. Maintain a separate private backup.

## Change and release

Review the [check workflow](../../.github/workflows/check.yml) and [course workflow](../../.github/workflows/course.yml). Verify checks on PR and main, including Linux native display tests. The publisher bundles the same-run client and desktop artifacts, tests installation and recovery, signs provenance, creates a fresh tag and downloads the public assets to compare bytes and check provenance again. A successful course rehearsal demonstrates rejection of modified or rehearsal material. It does not release an approved course. If upgrading fails, preserve diagnostic categories, use the verified bundled fallback, then publish a forward fix with a fresh version.

## 2.9 event compatibility

Back up learner records before upgrading and upgrade every sync peer together. Older builds cannot interpret new .12 and .13 attempts. After recording these, preserve the current database and replicas for forward recovery. For rollback, use only an isolated pre-upgrade snapshot with sync disabled. Raw choice identifiers and question IDs remain stable for existing practice. Labels change only presentation. The reserved journal accepts the recorded prior revision prefix for affected days because option indices and scoring are unchanged. Never carry that equivalence across a key or position change.

## Profile and answer compatibility

Run `env SUMMIT_PROFILE=fresh ~/.local/bin/summit` to create or reopen a local study profile. Use another new lowercase name to start again. Close Summit and launch normally to return to the default account. Named profiles disable folder sync. Named roots are under profiles/NAME inside SUMMIT_HOME or the default Summit data root. The 3.0 updater snapshots databases in those folders. An older installed updater may not snapshot named roots, so use the current installer before depending on that behavior. No schema conversion. Reserved scoring accepts the current, 2.9 and recorded pre-2.9 hashes when positions match. Back up first. Keep sync peers on one version. Preserve new records for forward recovery. Older versions cannot interpret the new reserved journal codes. Roll back only against an isolated pre-upgrade snapshot with sync off.

The installer explicitly copies item_design.py. Browser modules travel with ui/. Verify installed inputs independently of the checkout in check-install.sh and every signed archive.

## Course 1.8.0

The bundled data supplies .14 decisions and bound source notes through readings.json. No runtime search is required. Keep developer search leads out of the learner view. Back up before upgrading every replica. Preserve journals with new IDs for forward recovery. Roll back only against a disconnected pre-upgrade copy.

## 1.9.0 course data

The bundled readings supply optional rubric pairs ordered by edition. A legacy pack can omit this field. A present inventory must cover every mapped task and provide distinct evidence for each date. The bundled-content tests require full rubric coverage. Upgrading does not rewrite sync events. Use isolated snapshots when comparing older software.

## 3.2.1 deployment

The desktop reads the revised bundled scenarios without an event migration. Source fingerprints and passage leads are repository evidence only. The item gate exports comparisons in the keyed artifact. Preserve the separate blind export and keep identifications out of public logs.
