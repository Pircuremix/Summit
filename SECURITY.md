# Security practice

Use private GitHub vulnerability reporting where enabled. Otherwise contact the maintainer privately. Never post secrets, signed URLs, learner files or reproduction data from a real account. Report affected versions and a minimal synthetic example.

Treat installed course bundles as trusted. Reject path traversal, invalid origins, incompatible manifests and unverified releases. Keep network uploads opt-in. Never give a remote webview filesystem or shell permissions. Credentials belong in the system credential store. Archive verification must bind the canonical repository, main ref, expected workflow and hosted runner before extraction. Check transitive dependencies and review every lockfile change. Release credentials must stay out of PR jobs. Escalate suspicious dependency or signing changes before promotion.
