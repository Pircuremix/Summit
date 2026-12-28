# Recovery procedure

Stop writes first. Keep the whole original SUMMIT_HOME and the shared folder in separate private copies. Never delete the database to make startup succeed. Inspect diagnostics.jsonl for error categories. Check free space, permissions and hard-link support.

- For interrupted study, reopen the current version and resume. For a stale tab, copy any unsaved text privately before refreshing.
- For a bad update launch with SUMMIT_SAFE=1 and SUMMIT_BUNDLED=1. Safe mode disables downloads, folder exchange, native mode, external packs and enhanced panels. It never bypasses schema validation.
- For missing events, use Recovery → Merge. It preserves the current session and newer notes. For older local settings or database damage, list snapshots with python3 recover.py from the installation directory. Run python3 recover.py --snapshot NAME --into NEW_DIRECTORY. The target must be new. Launch with SUMMIT_HOME pointing there, SUMMIT_SAFE=1 and no sync. Compare counts and inspect a synthetic replay before choosing a permanent location.
- For unequal events with identical IDs, see packages/sync/README.md. For a course override issue preserve course-current and packs before rolling back.

Startup snapshots use UTC periods and retain ten session copies, fourteen daily, eight weekly, twelve monthly and five pre-upgrade snapshots per course. Same-time generations may share an inode. These local copies do not protect against disk failure. Keep separate verified offline exports.
