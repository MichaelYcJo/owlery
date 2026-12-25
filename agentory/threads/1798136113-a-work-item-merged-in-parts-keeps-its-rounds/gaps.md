# Closing memo: 1798136113-a-work-item-merged-in-parts-keeps-its-rounds

## Not verified

```aicd
unverified: 1
item: the whole suite, the repository-wide lint and the typecheck over the tree this phase leaves
answerer: the broad run: node scripts/gate.mjs
state: closed
closure: recorded in `trail/gate.md`: the broad gate passed at the commit it names, and it runs the suite, the lint and the typecheck
```

## Not done

The case of `apps/desktop/test/pr-check-folder.test.ts` that lists the scripts `chain_check.py` loads names neither `lib/merge_resolution.py` nor `lib/shots.py`, which it loaded before this work. The phase adds its own module there and leaves the two, since a script missing from the folder ends every run of the check, which other cases show.
