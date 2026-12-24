# Phase 1: 1798075780-a-removed-folder-leaves-a-work-item-misread

## What this phase found

**Two places where the build departs from `frame/design.md` H1.** Both were judged against H1 and the code at `046e684bf`.

- A worktree counts as standing only where its folder holds a `.git`. A folder that is still being copied back can hold the directory before its `.git`, and git reads nothing in it then. The reading of the facts asked for both before this work.
- Where something stands at the worktree's path and gives no directory, and the store of an archive that removed the folder stands, the place is the store's. H1 says none. The late reversals read the store there before this work, and would have lost what they show.

**The choices the plan left to the build.**

- `apps/desktop/src/daemon/record-source.ts` holds the judgment as functions that take what the callers hold, and asks git nothing. The record's subject holds the directory the last answered read of a branch found, and gives the place (`apps/desktop/src/daemon/daemon-record.ts#RecordSubject.placeOf`).
- `apps/desktop/src/daemon/record-source.ts#directoryFromTop` moved there from `apps/desktop/src/daemon/late-reversals.ts`, since the place and the push both read it.
- A read of the head asks for the place once and gives it to each reader of a fact, so one reading is not made by two directories. The reading keeps that directory, or none where the worktree it was read in was gone at the end.
- Where there is no place now and the head stayed, the facts stay as they were read. H1 leaves this open, and the build keeps what the daemon did before.
- `apps/desktop/src/daemon/inspection-state.ts#workItemInspection` and `#routeAt` take the worktree's place where a caller gives none. The callers beside the reads act in the worktree.

**A person's worktree that comes back wins again.** The place names the worktree's directory at the next pass. Where that is the directory the facts were read by, nothing is read again. Where it is another one, the facts are read again at the same head, and where a commit landed meanwhile they are the new head's. The order of the reads that #1301 brought holds, since the directory stands in the reading that order keeps or drops: a read by the branch's directory that began earlier and ended later is dropped.

**A pass with nothing new starts one git process for the repository, as before.** The case of R8 counts `for-each-ref` alone for a work item whose folder stands beside one whose folder is gone, and again with two whose folder is gone.

**A case of an earlier work item held the opposite of R1.** In `apps/desktop/test/daemon-reads-records.test.ts` a daemon started without the folder sent no inspection, no route and no roles. *Removes* does not name it. It now holds that the facts are sent. The case of `apps/desktop/test/daemon-branch-record.test.ts` that *Removes* names is gone.

**The new cases were seen red against the sources before the change.** `<run>` is `pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs`. In `daemon-branch-facts.test.ts` 7 of 8 failed. The eighth holds the refusal that stands as it was. In each of the other three, the case for #1922 failed alone. The verdict lines are given without their note on the files taken out:

```
agentic red --from 046e684bf --tests "<run> test/daemon-branch-facts.test.ts" apps/desktop/src/daemon
agentic red: red (exit 1 with the paths as 046e684bf holds them, exit 0 at HEAD 75efc86cc; 29.1s)
agentic red --from 046e684bf --tests "<run> test/daemon-reads-records.test.ts" apps/desktop/src/daemon
agentic red: red (exit 1 with the paths as 046e684bf holds them, exit 0 at HEAD 75efc86cc; 57.7s)
agentic red --from 046e684bf --tests "<run> test/pull-request-find.test.ts" apps/desktop/src/daemon
agentic red: red (exit 1 with the paths as 046e684bf holds them, exit 0 at HEAD 75efc86cc; 3.0s)
agentic red --from 046e684bf --tests "<run> test/daemon-pull-request.test.ts" apps/desktop/src/daemon
agentic red: red (exit 1 with the paths as 046e684bf holds them, exit 0 at HEAD 75efc86cc; 113.6s)
```

`daemon-late-reversals.test.ts` fails there at an import, which says nothing of R4. Its case was seen red by the break of `late-reversals.ts` below.

**The breaks.** Each ran with `agentic mutate <file> --replace … --tests "<run> <cases> --bail 1"`, at `75efc86cc` but for the last two rows, which ran at `30e04f373`.

| File broken | Cases | Breaks | Result |
|---|---|---|---|
| `record-source.ts` | `record-source.test.ts` | the worktree not first; its `.git` not asked for; the store's directory not taken; a folder that stands not told apart; the branch not asked; both halves of `placeStood` | 7 red |
| `daemon-record.ts` | `record-source.test.ts`, `daemon-branch-facts.test.ts` | the branch now not compared with the one read, twice; the pass's read not kept; a read that finds none keeping the old directory; the start's read not kept | 4 red, 1 survived |
| `daemon-reads.ts` | `daemon-reads-order.test.ts`, `daemon-branch-facts.test.ts` | the directories not compared; no second reading; a second reading at each pass; the directory kept though the worktree went; the facts read before the record; the inspection, the marks, what came back and the route each read with no place; the sheet and a record's text not read by the place | 10 red, 1 survived |
| `late-reversals.ts` | `daemon-late-reversals.test.ts` | git run in the worktree's path | red, the case of R4 |
| `daemon-wiring-work-items.ts` | `daemon-late-reversals.test.ts` | no place given to the late reversals | red |
| `pull-request-find.ts` | `pull-request-find.test.ts` | no directory given to the look | red |
| `daemon-wiring-pull-request.ts` | `daemon-pull-request.test.ts` | no place given to the look | red, the case of R7 |
| `daemon-record.ts` | `record-source.test.ts` | the start's read not kept | red |
| `daemon-reads.ts` | `daemon-branch-facts.test.ts` | what came back, the taken work and the build's commits each read with no place | 3 red |

The two that survived are the start's read and what came back. `30e04f373` adds a case for the first, and gives the head of the case of R2 a check that came back and a commit of another work item.
