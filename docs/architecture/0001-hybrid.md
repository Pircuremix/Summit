# ADR 0001 · Incremental desktop adoption

Decision · Keep one transactional service and share it between the default browser and an opt-in Tauri shell. Build new analytics and preview panels in TypeScript as lazy modules. Preserve tested ES routes and recovery tools.

Reason · A second storage implementation would create two migration paths during a repository rename. Native WebKit behavior still needs a target-device test. The independent service allows safe fallback and existing profile reuse.

Consequences · Python remains a runtime dependency. A frontend change requires both model and browser tests. The compiled panel ships inside the attested archive. Preserve a browser-only recovery path with no pack overrides. Revisit this decision after desktop parity and benchmark evidence.
