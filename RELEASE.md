# Change and release workflow

Update the branch from the latest approved main. Trace a requirement, write a failing test, implement and review. Require green check, compatibility and native jobs for the final PR head. Inspect desktop-screens and record omissions. Never approve a PR by switching off a failing gate.

For a software release advance VERSION, both Tauri version values, Cargo.lock, CHANGELOG, HANDOFF and PROJECT_STATE. Inspect tree and workflow permission changes. Merge by exact head SHA. check.yml builds locked artifacts in read-only jobs. The publication job packages the same run, validates installation and tests the archive, creates a GitHub attestation, verifies it and publishes an immutable version tag. Compare downloaded checksums and attestation again. A preexisting tag must never be replaced. On mismatch suspend promotion and issue a new version after repair.

Record the actual commit, workflow, tag, asset digest, any blocked checks and remaining evidence in the PR. Test offline, migration and rollback. Preserve the old cache until the new version starts. Treat a repository rename as a trust-root change requiring verified reinstall.

Course releases use course.yml on demand and never take the application latest slot. Publication requires current issuer verification, approved manifest and a passing strict gate. Rebuild any dependent course material after a source revision. See docs/operations/checklist.md.
