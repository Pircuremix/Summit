## Scope and requirement IDs

## Risk, data migration and rollback

## Tests and measured results

## Content impact and source changes

## Remaining evidence and next maintainer action

## Handbook gate

- [ ] Append the five fields in docs/MEMORY.md. Update affected chapters, HANDOFF.md and CHANGELOG.md.
- [ ] Stage new paths, run python3 tools/handbook.py --write and stage docs/INVENTORY.md.
- [ ] Verify the committed range with python3 tools/handbook.py --base origin/main.
- [ ] Recheck changed references with tools/impact.py and record outstanding evidence.

## Student acceptance

- [ ] Link full-course simulation, synthetic profile, visual, restore, item audit and strict results.
- [ ] Record red test, root cause, repair and final SHA for each failure.
- [ ] Update docs/OPEN.md and attach post-release verification to this PR.
