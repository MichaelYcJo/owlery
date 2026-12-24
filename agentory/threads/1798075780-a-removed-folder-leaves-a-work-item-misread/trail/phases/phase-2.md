# Phase 2: 1798075780-a-removed-folder-leaves-a-work-item-misread

## What this phase found

**The choices the plan left to the build.**

- The hold and the batch read the record in one form, `apps/desktop/src/daemon/request-hold.ts#BatchRecord`, whose questions have no line of the file, because the record the daemon holds names none. `request-hold.ts#heldRecord` makes it from what the lists carry (H2), and `apps/desktop/src/daemon/daemon-record.ts#RecordSubject.heldWithoutFolder` gives that for a folder gone by hand.
- A pass that read another record from the branch than the one held calls `apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject.startRequest` for the request (Q2). The daemon's start calls `daemon-chain-start.ts#ChainStartSubject.branchesReadAtStart` once its reads of the branches ended. A pass after the start finds the record as the start read it, so the start takes the turn itself.
- The leave at the start (Q5) is judged at once for a work item whose folder stands, and for the others in `branchesReadAtStart`, before a client is taken.

**No chain starts in a folder that is gone.** The turn of a request asks `whyNoRun` before each start, as it did. A work item without its folder whose own chain rested on the hold is therefore stored as stopped, with a sentence that names the folder, and it keeps its request. The person starts it once the folder is back. Leaving it resting was weighed against the rule for a refused start of the turn, which stores each such chain as stopped, and the rule stands.

**The refusal of a change of the route says a way on that works.** The case of C1 sends the change, puts the worktree back on its branch by git, sends the same change again, and finds it committed.

**Where C2 is judged.** The commit of a change asks `whyNoRun` again after git said where the worktree stands, and after a commit that failed. In both places the change stays with no failed try. A folder that goes while the change is being taken, after the refusal was judged, leaves the change stored and waiting in the same way.

**A case of an earlier work item now holds the opposite.** In `apps/desktop/test/daemon-branch-record.test.ts` the batch was refused where the work item without a folder held a batch that asks nothing. *Removes* names it. That row now holds the refusal for a record with no batch (Q4), and a new case holds that the batch is taken where nothing is asked there (Q3).

**The new cases were seen red against the sources before this phase.** `<run>` is `pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs`. The case of Q3 failed alone in its file, and the three of C1 and C2 in theirs. The rows of Q4 pass there too, since that refusal stood. The verdict lines are given without their note on the files taken out:

```
agentic red --from c06e28932 --tests "<run> test/daemon-request-without-folder.test.ts" apps/desktop/src/daemon
agentic red: red (exit 1 with the paths as c06e28932 holds them, exit 0 at HEAD 0f9ee52a6; 228.4s)
agentic red --from c06e28932 --tests "<run> test/daemon-branch-record.test.ts" apps/desktop/src/daemon
agentic red: red (exit 1 with the paths as c06e28932 holds them, exit 0 at HEAD 0f9ee52a6; 46.3s)
agentic red --from c06e28932 --tests "<run> test/daemon-route-commit.test.ts" apps/desktop/src/daemon
agentic red: red (exit 1 with the paths as c06e28932 holds them, exit 0 at HEAD 0f9ee52a6; 55.9s)
```

**The breaks.** Each ran with `agentic mutate <file> --replace … --tests "<run> <cases> --bail 1"` at `0f9ee52a6`.

| File broken | Cases | Breaks | Result |
|---|---|---|---|
| `daemon-chain-start.ts` | `daemon-request-without-folder.test.ts` | the held record not read; no leave after the start's reads; no turn after them; a work item whose folder stands judged after them too; the turn not asking whether anything may start | 4 red, 1 survived |
| `daemon-reads.ts` | `daemon-request-without-folder.test.ts` | no turn after a pass read the branch | red |
| `daemon-archive.ts` | `daemon-request-without-folder.test.ts` | the start not judging the requests | red |
| `request-hold.ts` | `request-hold.test.ts` | a question that parks read as the batch's; an open question read as answered; both halves of `needsWord` | 4 red |
| `daemon-word.ts` | `daemon-branch-record.test.ts` | the batch refused whatever the record holds; never refused for the folder | 2 red |
| `daemon-route.ts` | `daemon-route-commit.test.ts` | the folder not asked for at the change; not asked for after git's answer; not asked for after the failed commit | 3 red |
| `route-change.ts` | `route-change.test.ts` | no refusal for the folder | red |

The one that survived takes the turn of a request whose folders all stand at the daemon's start. The frame says nothing of such a request, and the code leaves it as it was, so no case holds it.
