# Phase 1: 1798212493-the-folders-return-is-told-whatever-was-composed

## What this phase found

Choices taken from the rows `left to the build` of `frame/plan.md` *Alternatives considered*:

- `apps/desktop/src/daemon/held-told.ts#HeldTold` is built in `daemon-wiring-work-items.ts` and is given the read of why a hand act is held now (`daemon-work-items.ts#handHeldNow`). It is asked with `toEvery`, `toOne` and `moved`. It keeps the work items that are not archived, since the read asks of no others.
- The `looked` case is one title run for each way, S1 and S2. Its work item has a branch: on a work item with none, the case of S2 passed at the base's daemon.
- No further statement of R1 was found.

One case stands beside those the frame lists: a client whose `ready` alone said that the folder was gone. With the keeping at `ready` taken out, no other case failed.

S1, S2 and S4 seen red against the base's daemon; the three failed cases are theirs. `<out>` is a file or a folder outside the repository, and in a `--replace` each `<…>` stands for the statement it names, as the file holds it.

```
agentic red --from 34032a441 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/daemon-reads-branches.test.ts" apps/desktop/src/daemon > <out>
agentic red: red (exit 1 with the paths as 34032a441 holds them, exit 0 at HEAD f3631c146; 0 of 1 paths did not stand at 34032a441, and 1 files of HEAD's were taken out; 112.6s): a file HEAD holds under the paths did not stand at 34032a441, so a case that loads one fails at its import whatever the change did; read the failing line above
```

S3 is held by the keeping at the answer to `readLists`, and the case of the `ready` by the keeping there. The breaks take out, in this order, the keeping at the answer to `readLists`, at the lists to every client and at the `ready`; the first is seen red in S3's case alone. The third survived in this run, before its case was written:

```
agentic mutate apps/desktop/src/daemon/daemon-clients.ts --replace "<toOne before the inbox>" "" --replace "<toEvery>" "" --replace "<toOne before the ready>" "" --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/daemon-reads-branches.test.ts" --out <out>
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (161.9s)
```

The third again, with the case "tells a client that a work item's folder is back where its `ready` alone said that the folder was gone (#1225)", which alone failed:

```
agentic mutate apps/desktop/src/daemon/daemon-clients.ts --replace "<toOne before the ready>" "" --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/daemon-reads-branches.test.ts" --out <out>
red: the cases failed against the mutation (exit 1) (77.0s)
```

S5's case, against three breaks of `held-told.ts`: nothing cleared at a list to every client, a work item no list carried read as a change, and `every` in place of `some`:

```
agentic mutate apps/desktop/src/daemon/held-told.ts --replace "<this.told.clear()>" "" --replace "<return false>" "<return true>" --replace "<some>" "<every>" --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/held-told.test.ts" --out <out>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (5.5s)
```

S6, the run that stands for the hosted failure: a copy of `file-edit.test.ts`, not committed, whose case E10 sends the window a `blur` right after the folder is put back. At the base's daemon it failed with "the window never showed the tree listed again and the change on disk said, with no press", and at HEAD it passed:

```
agentic red --from 34032a441 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/test_tmp_blur.test.ts -t 'as when the worktree is gone'" apps/desktop/src/daemon > <out>
agentic red: red (exit 1 with the paths as 34032a441 holds them, exit 0 at HEAD f3631c146; 0 of 1 paths did not stand at 34032a441, and 1 files of HEAD's were taken out; 48.2s): a file HEAD holds under the paths did not stand at 34032a441, so a case that loads one fails at its import whatever the change did; read the failing line above
```

The suites at `f3631c146`, each exit 0; the last is `docs/testing.md`'s slowed run, made in `apps/desktop`:

```
pnpm --filter @owlery/desktop run test:app test/file-edit.test.ts test/workflow-edit.test.ts
pnpm --filter @owlery/desktop run test:unit test/daemon-reads-branches.test.ts test/held-told.test.ts test/daemon-reads-order.test.ts
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/daemon-reads-branches.test.ts
```

The search for the fact the change rewrote, R1:

```
git grep -n -i -E '#1225|heldLastGiven|heldGiven|heldMoved|in the list last|last given' -- apps docs scripts
```

- `apps/desktop/test/daemon-reads-branches.test.ts`, the two cases of #1225 that stood before: they say what a client is told, which holds.
- `docs/roadmap.md` and `docs/roadmap.ko.md`, the row of 0.7.0: it says what that release found and closed.
