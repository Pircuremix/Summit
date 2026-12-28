# Replication contract

Exchange only immutable events across trusted devices. ID is 32 lowercase hexadecimal characters. Sort by Unix milliseconds then ID. Deduplicate equal records, merge completion and lab sets and prefer the latest revision for each journal, highlight, note or exam date. Preserve earlier revisions. Ratings carry a session ID and associated answer ID. Unknown kinds or unequal payloads sharing an ID stop the merge.

For collisions pause folder replication, copy both trees, compare differing JSON privately and isolate the conflicting file outside the exchange directory. Restore the original from the writer. Preserve any additional note as a fresh journal entry. Never silently invent a replacement event ID. Reload each device and compare exports. Keep keys outside the sync directory.
