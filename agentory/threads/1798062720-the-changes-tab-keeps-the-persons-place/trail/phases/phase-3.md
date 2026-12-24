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

### The merge of `release/next` at `17e0f5ff5`

The merge conflicted in `ReadsSubject.readBranch` alone, with #1902 (`f2827f3cc`). The merged read holds both rules: a read that began before a read already taken writes nothing, and a head read without the work item's directory or its `.git` is read again once both stand. The base's prefix is asked of the repository's folder in both places that read it.

- **A dropped read leaves no wrong mark that the directory was missing.** `withoutDirectory` is a field of the reading, so `take` writes it with the facts it speaks of or writes neither. Where an earlier read found the directory and ended behind a later one that did not, its facts are dropped with its mark, the mark held stays set, and the next read reads the head again. The fourth case of `apps/desktop/test/daemon-reads-order.test.ts` holds that.
- **One crossing costs a read more.** A later read that finds only the distance changed reads the changed files again and then writes the other facts as it found them at its start. An earlier read that read those facts again in between, since the folder came back, is written over. The mark written with the older facts is still set, so the next read brings them back. Read in the code and not run.
- **The read of a record from the branch needs no turn** (`ReadsSubject.readFromBranch`). `RecordSubject.readAtHead` is called there alone, that is called by `readCommits` alone, and `readCommitsNow` starts no pass while one is under way, so two such reads of a work item never cross. The reads of one branch that `readBranchNow` and a creation start read no record. The read at the daemon's start ends before the daemon listens (`apps/desktop/src/daemon/daemon.ts#Daemon.listen`), and a pass begins only once a client is connected. A record read from the folder is written without a wait, and `readAtHead` asks again after git answered whether the folder is gone, so it writes nothing over a folder that stands. A pass can read the record at a head the branch has left since, and the next pass reads it at the new one. Read in the code and not run.
- **#1903 and #1569 change no read of a branch.** They change the turns of a worktree and of a repository's `config`, and the reads of a pull request's checks. No comment of this work speaks of those.

`<E>` is `<D>` with `test/daemon-reads-records.test.ts` beside its file. The mutants are, in order: the turn not checked, the head never read again, the directory looked for only before the reading, only after it, the mark cleared by a read that changed no head, and the prefix asked of the worktree in each of the two places. The first is this work's rule, and the others are #1902's.

```
agentic mutate apps/desktop/src/daemon/daemon-reads.ts --timeout 1500 --out <scratch>/m --tests "<E>" (7 --replace pairs, at ca0485e6d)
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (232.4s)
```

The new case ended at its time limit under the second mutant, since it waits for a read that then never comes, and failed by its own assertion under the first and the fifth.
