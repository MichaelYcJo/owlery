# Phase 3: 1798062720-the-changes-tab-keeps-the-persons-place

## What this phase found

- **A read writes at its end, in one step** (`apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject.readBranch`). It wrote the distance from the base before it read the facts at a new head, and the rest after, so an earlier read could have written half. The distance now reaches the clients with the facts at the same head.
- **A later read that found nothing changed is taken too.** Without that, a branch put back to the head the daemon holds would have let the earlier read write the head that is gone. The second case of `apps/desktop/test/daemon-reads-order.test.ts` holds it.
- **The turn of a read of a repository's branches is taken before git is asked**, for the work items read together too.
- **A read in which git itself fails is written as a branch that is gone**, as before this work: `readBranches` gives no head for both. The frame said that a later read that failed writes nothing. That holds for one that was dropped, threw or has not ended. Telling git's failure from a branch that is gone would change what `readBranches` gives to its callers, and the next read, 3 s later while a client is connected, brings the branch back. The case holds that later reads go on. `frame/plan.md` *Alternatives considered* says so since 2026-12-24.
- **The poll itself still waits for a read of every branch that never ends**: `readCommitsNow` runs one at a time, as before this work. What this phase holds is that such a read keeps no other read's answer from being written.

The case holds a read by the workflow it asks for at a head, over a real repository, with no daemon. A crossing in a running daemon was not ordered, as `frame/plan.md` *Phases* says.

`<D>` is `sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-reads-order.test.ts </dev/null'` and `<scratch>` the build's scratch directory. Two of the three cases failed against the old code, each where the older read ended last and its reading stood. The third passes there, since the old code let every read write. The third mutant breaks it: a read taken at its start.

```
agentic red --from 11d6c87a7 --timeout 1500 --tests "<D>" apps/desktop/src/daemon/daemon-reads.ts
agentic red: red (exit 1 with the paths as 11d6c87a7 holds them, exit 0 at HEAD 56567ac35; 0 of 1 paths did not stand at 11d6c87a7, and 0 files of HEAD's were taken out; 4.1s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-reads.ts --timeout 1500 --out <scratch>/n1 --tests "<D>" (5 --replace pairs)
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (11.0s)
```
