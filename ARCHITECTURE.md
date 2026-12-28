# Runtime boundaries

The installed launch script applies a private umask. updater.py selects a verified cache or bundled build. summit.py creates a loopback server on an ephemeral port with a random path prefix. The browser and optional Tauri window consume the same API. The desktop shell manages the window only. All study transactions remain in Python.

| Boundary | Responsibility |
|---|---|
| apps/desktop | Rust, Tauri and local window geometry. No shell command IPC |
| app.js and ui | Router, shared controls, keyboard, study and practice. ui/model.mjs is the only learner state owner |
| packages/ui and apps/content-studio | React panels loaded on demand with Vite, Radix, Lucide, ECharts and Zod. Zustand stores reporting range only |
| packages/analytics | Pure functions over answer and rating events |
| packages/learning-engine | Concept grouping, recommendations, prerequisites and interval adjustment |
| packages/storage and storage.py | Forward migrations, backups, atomic compare-and-swap revision, event outbox |
| packages/sync | External age transport and record contract |
| courses, catalogue.py and pack.py | Profile, compiler, revision evidence and dependency reporting |
| infrastructure and tests | Release assembly, synthetic probes, mutation and load tests |

All addresses below are relative to the current launch URL. GET api/v1/data returns a complete course and event snapshot. GET api/v1/backup exports portable records. GET api/v1/snapshots lists recovery points. POST commit takes revision, state and events. POST restore takes revision and archive. POST snapshot takes an empty object. POST recover takes revision and a listed name. Use the api/v1 prefix for every write. Send same-origin JSON. Reject conflicting state with 409 and invalid writes with 422. Reload after a stale revision. Treat a lost acknowledgement as indeterminate and reload before retrying.

Read docs/architecture/0001-hybrid.md and quality/APPLICATION.md for the original route map. Evolve one boundary at a time and update both clients and fixtures before a protocol switch.
