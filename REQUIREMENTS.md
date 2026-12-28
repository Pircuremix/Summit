# Summit platform register

Integrated means a code path exists. Partial means the scope or evidence remains limited. Prototype means opt-in. No row implies external certification. See TESTING.md for the release matrix.

| ID | Capability | Evidence | State |
|---|---|---|---|
| S01 | Modular application | app.ts | Integrated |
| S02 | TypeScript frontend | tsconfig.client.json | Integrated |
| S03 | UI library | ui/core.mts | Integrated |
| S04 | Central state | ui/model.mts | Integrated |
| S05 | SQL migration | packages/storage/migrations.py | Integrated |
| S06 | API version | summit.py | Integrated |
| S07 | Background jobs | packages/sync/outbox.py | Integrated |
| S08 | Dependency locks | package-lock.json | Integrated |
| S09 | Error handling | ui/core.mts | Integrated |
| S10 | Feature switches | summit.py | Integrated |
| S11 | Knowledge graph | packages/learning-engine/engine.mts | Integrated |
| S12 | Concept mastery | packages/learning-engine/engine.mts | Integrated |
| S13 | Confidence | ui/practice.mts | Integrated |
| S14 | Adaptive difficulty | ui/practice.mts | Integrated |
| S15 | Spaced reviews | ui/model.mts | Integrated |
| S16 | Misconceptions | packages/learning-engine/engine.mts | Integrated |
| S17 | Remediation | ui/workspace.mts | Integrated |
| S18 | Prerequisites | packages/learning-engine/engine.mts | Integrated |
| S19 | Recommendations | packages/learning-engine/engine.mts | Integrated |
| S20 | Forgetting | packages/learning-engine/engine.mts | Integrated |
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
| S31 | Collection | ui/workspace.mts | Integrated |
| S32 | Levels | ui/stats.mts | Integrated |
| S33 | Daily quests | ui/workspace.mts | Integrated |
| S34 | Weekly challenges | ui/workspace.mts | Integrated |
| S35 | Domain trophies | ui/workspace.mts | Integrated |
| S36 | Ranks | ui/workspace.mts | Integrated |
| S37 | Completion tracking | ui/stats.mts | Integrated |
| S38 | Records | ui/workspace.mts | Integrated |
| S39 | Notifications | ui/core.mts | Integrated |
| S40 | New Game+ | ui/practice.mts | Integrated |
| S41 | Command palette | ui/core.mts | Integrated |
| S42 | Focus mode | ui/core.mts | Integrated |
| S43 | Dashboard controls | ui/workspace.mts | Integrated |
| S44 | Activity calendar | packages/ui/platform.tsx | Integrated |
| S45 | Markdown notebook | ui/workspace.mts | Integrated |
| S46 | Highlights | ui/workspace.mts | Integrated |
| S47 | Glossary | ui/workspace.mts | Integrated |
| S48 | Split reading | ui/workspace.mts | Integrated |
| S49 | Timer | ui/workspace.mts | Integrated |
| S50 | Shortcuts | ui/core.mts | Integrated |
| S51 | Rolling backups | packages/storage/recovery.py | Integrated |
| S52 | Upgrade snapshot | updater.py | Integrated |
| S53 | Integrity checks | summit.py | Integrated |
| S54 | Atomic writes | storage.py | Integrated |
| S55 | Safe mode | summit.py | Integrated |
| S56 | Rollback | updater.py | Integrated |
| S57 | Diagnostic log | packages/storage/recovery.py | Integrated |
| S58 | Crash recovery | ui/practice.mts | Integrated |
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
| S73 | Linux compatibility | tests/wayland.py | Partial |
| S74 | Dependency audit | .github/workflows/check.yml | Integrated |
| S75 | Release verification | infrastructure/verify.sh | Integrated |
