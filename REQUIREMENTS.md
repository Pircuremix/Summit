# Summit platform register

Integrated means a code path exists. Partial means the scope or evidence remains limited. Prototype means opt-in. No row implies external certification. See TESTING.md for the release matrix.

| ID | Capability | Evidence | State |
|---|---|---|---|
| S01 | Modular application | app.js | Integrated |
| S02 | TypeScript frontend | packages/ui/platform.tsx | Partial |
| S03 | UI library | ui/core.mjs | Integrated |
| S04 | Central state | ui/model.mjs | Integrated |
| S05 | SQL migration | packages/storage/migrations.py | Integrated |
| S06 | API version | summit.py | Integrated |
| S07 | Background jobs | packages/sync/outbox.py | Integrated |
| S08 | Dependency locks | package-lock.json | Integrated |
| S09 | Error handling | ui/core.mjs | Integrated |
| S10 | Feature switches | summit.py | Integrated |
| S11 | Knowledge graph | packages/learning-engine/engine.mjs | Integrated |
| S12 | Concept mastery | packages/learning-engine/engine.mjs | Integrated |
| S13 | Confidence | ui/practice.mjs | Integrated |
| S14 | Adaptive difficulty | ui/practice.mjs | Integrated |
| S15 | Spaced reviews | ui/model.mjs | Integrated |
| S16 | Misconceptions | packages/learning-engine/engine.mjs | Integrated |
| S17 | Remediation | ui/workspace.mjs | Integrated |
| S18 | Prerequisites | packages/learning-engine/engine.mjs | Integrated |
| S19 | Recommendations | packages/learning-engine/engine.mjs | Integrated |
| S20 | Forgetting | packages/learning-engine/engine.mjs | Integrated |
| S21 | Content schema | packages/contracts/course.schema.json | Integrated |
| S22 | Stable identifiers | quality/lock.json | Integrated |
| S23 | Citation registry | sources.json | Integrated |
| S24 | Revision history | catalogue.py | Integrated |
| S25 | Dependency impact | tools/audit.py | Integrated |
| S26 | Duplicate detection | quality.py | Integrated |
| S27 | Distractor checks | catalogue.py | Integrated |
| S28 | Content studio | apps/content-studio/Studio.tsx | Integrated |
| S29 | Editorial gates | quality.py | Integrated |
| S30 | Independent course updates | .github/workflows/course.yml | Partial |
| S31 | Collection | ui/workspace.mjs | Integrated |
| S32 | Levels | ui/stats.mjs | Integrated |
| S33 | Daily quests | ui/workspace.mjs | Integrated |
| S34 | Weekly challenges | ui/workspace.mjs | Integrated |
| S35 | Domain trophies | ui/workspace.mjs | Integrated |
| S36 | Ranks | ui/workspace.mjs | Integrated |
| S37 | Completion tracking | ui/stats.mjs | Integrated |
| S38 | Records | ui/workspace.mjs | Integrated |
| S39 | Notifications | ui/core.mjs | Integrated |
| S40 | New Game+ | ui/practice.mjs | Integrated |
| S41 | Command palette | ui/core.mjs | Integrated |
| S42 | Focus mode | ui/core.mjs | Integrated |
| S43 | Dashboard controls | ui/workspace.mjs | Integrated |
| S44 | Activity calendar | packages/ui/platform.tsx | Integrated |
| S45 | Markdown notebook | ui/workspace.mjs | Integrated |
| S46 | Highlights | ui/workspace.mjs | Integrated |
| S47 | Glossary | ui/workspace.mjs | Integrated |
| S48 | Split reading | ui/workspace.mjs | Integrated |
| S49 | Timer | ui/workspace.mjs | Integrated |
| S50 | Shortcuts | ui/core.mjs | Integrated |
| S51 | Rolling backups | packages/storage/recovery.py | Integrated |
| S52 | Upgrade snapshot | updater.py | Integrated |
| S53 | Integrity checks | summit.py | Integrated |
| S54 | Atomic writes | storage.py | Integrated |
| S55 | Safe mode | summit.py | Integrated |
| S56 | Rollback | updater.py | Integrated |
| S57 | Diagnostic log | packages/storage/recovery.py | Integrated |
| S58 | Crash recovery | ui/practice.mjs | Integrated |
| S59 | Sync conflicts | packages/sync/README.md | Integrated |
| S60 | Recovery center | recover.py | Integrated |
| S61 | Unit | tests/test_platform.py | Integrated |
| S62 | Integration | journey.js | Integrated |
| S63 | End-to-end | smoke.py | Integrated |
| S64 | Visual regression | tests/visual.py | Integrated |
| S65 | Accessibility | tests/accessibility.py | Integrated |
| S66 | Performance | tests/benchmark.py | Integrated |
| S67 | Stress | tests/load.mjs | Integrated |
| S68 | Soak | tests/soak.py | Integrated |
| S69 | Fault injection | test_storage.py | Integrated |
| S70 | Migration | tests/test_platform.py | Integrated |
| S71 | Property testing | tests/engine.mjs | Integrated |
| S72 | Mutation | tests/mutate.py | Integrated |
| S73 | Linux compatibility | infrastructure/desktop-smoke.sh | Partial |
| S74 | Dependency audit | .github/workflows/check.yml | Integrated |
| S75 | Release verification | infrastructure/verify.sh | Integrated |
