# Phase 2: 1796125336-the-crafters-place-counts-the-records-commits-as-a-build

## What this phase found

### The frame holds for this phase

The build read the frame at `9a244f98`. Each coordinate the phase stands on is where `frame/plan.md` *Technical context* puts it: `apps/desktop/src/daemon/branch-since-base.ts` lists the commits with one `git log --numstat`, `apps/desktop/src/daemon/daemon-reads.ts#ReadsSubject.readBranch` reads the facts of a head only where the head moved, `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.workItemOf` sends `inspection`, `took` and `roles` only where a reading stands, and `apps/desktop/test/repositories.ts#traced` counts a piece of work's git processes. The `chosen` rows A1, A4, A8, A10, A12 and A14 are built as stated. Each new import names the module that defines its unit, and `apps/desktop/src/daemon/worktrees.ts` gains no name. Judged against `frame/design.md` H1 and S4, and `frame/plan.md` *Phases*, row 2.

### The choices the build took from the rows left to it

- **A18, how the daemon asks git for the paths.** One `git log -z --no-renames --name-only --diff-merges=first-parent --format=%x00%H <base>..<head> --` over the whole range, at the head's commit, in `branch-since-base.ts#buildCommits`. The list's own log was not widened: it holds the newest twenty commits with `--numstat`, and the count needs every commit of the range. `-z` gives each path as it is on disk. The case of `apps/desktop/test/branch-since-base.test.ts` *buildCommits* holds a path with a line break. The cost is one process for each work item whose head moved and whose worktree holds its directory (the measurement in `apps/desktop/measurements/daemon-git.md` *The read of the build's commits, issue #570*).
- **A19, the names and places.** The rule of S4 stands in `apps/desktop/src/daemon/records-commits.ts` as `recordsAlone` and `buildCommitCount`, with its cases in `apps/desktop/test/records-commits.test.ts`, of the layer `logic`. The git side stands in `branch-since-base.ts#buildCommits`, whose cases join the file's group in `apps/desktop/test/branch-since-base.test.ts`. The daemon's cases of S1, S3 with S4's merge, S5, S8 and S10 stand in a new file, `apps/desktop/test/daemon-reads-build-commits.test.ts`, of the layer `pty`, which builds one world of a hand-over and copies it for each case. The daemon's read is `daemon-reads.ts#ReadsSubject.builtOf`.
- **A21, the log's words.** `the build's commits of work item <id> were not read: <git's words>`, in the form of the other reads of a head, such as `the route of work item <id> was not read: …`.

### Gaps of the frame the build filled

- **The creation's reading of a work item with no branch.** `apps/desktop/src/daemon/daemon-creation.ts` stores a reading of a worktree just checked out at its base, with no commits, and the frame names no value of H1 for it. The build stores `buildCommits: 0` beside the `newCommits` of 0 the same code stores, so the message of a new work item says no build, as its count of every commit does. The proofer reads it; `apps/desktop/test/daemon-creation.test.ts` *creates a work item and opens a pane* holds it.
- **The directory as a path from the repository's top.** `decision-record.ts#workItemDirectory` gives a folder of the worktree, and git names each path from the repository's top with `/`. The build gives `buildCommits` the directory's path relative to the worktree, with `/` between its names, since a work item's worktree is the top of its checkout. The proofer reads it.
- **The case of S10 that tells null from the count.** A base commit the repository does not hold, which `frame/design.md` S10 names for its case, also leaves `newCommits` null, so that case cannot tell an H1 of null from an H1 that copies `newCommits`: `agentic mutate` of `return null` to `return count` in `builtOf` survived it. The build added a second case, in which a stand-in git first on `PATH` refuses the `log -z` alone, so `newCommits` reads 2 and H1 null. The proofer reads it.

### How "the tree's own writers" were read

`frame/plan.md` row 2 asks for a case of S1 over a worktree whose routing, `issue.md` and route judgment the tree's own writers committed. The case writes them with the functions the daemon writes them with, `chain/routing.ts#routingText` with its hand-over argument, `issue-record.ts#issueRecordText`, `chain/routing.ts#judgedRoutingText`, `chain/routing.ts#routeQuestion` and `decision-record-text.ts#withBatchQuestion`, and commits each set as one commit, as `apps/desktop/test/screenshots-app.ts` does for the scene's request. It does not hand over an issue through `createWorkItem`, which asks `gh`. The case then starts a daemon over that worktree and reads `newCommits` 2, `buildCommits` 0 and the roles `framer` and `crafter` from the message. That is this phase's run on the real path for the issue's *Done when* item on a case of the daemon.

### Seen red

- `apps/desktop/test/records-commits.test.ts`, every case, before `records-commits.ts` existed: the file failed to import the module.
- `apps/desktop/test/branch-since-base.test.ts` *buildCommits*, both cases, before the function existed: `TypeError: buildCommits is not a function`.
- `apps/desktop/test/daemon-reads-build-commits.test.ts`, its five first cases, before the daemon sent the field: each timed out waiting for a message with `buildCommits`.
- The cases added after the first commit were seen red by `agentic mutate`: the move into the directory in `branch-since-base.test.ts` by removing `--no-renames` ("expected 6 to be 7"), and the stand-in case of S10 by `return count` in `builtOf`.

### Mutations

Each by `agentic mutate` with the file's cases as `--tests`, each red, with the case that went red:

| Unit | Mutation | Red case |
|---|---|---|
| `records-commits.ts#recordsAlone` | drop `paths.length > 0 &&` | the case of a commit that changes no path, and `buildCommitCount`'s |
| `records-commits.ts#recordsAlone` | the directory's prefix without its closing `/` | the sibling's case, and the closing slash's |
| `records-commits.ts#recordsAlone` | `every` to `some` | four cases, the move's among them |
| `branch-since-base.ts#buildCommits` | drop `--no-renames` | the count of the range, 6 for 7 |
| `branch-since-base.ts#buildCommits` | drop `--diff-merges=first-parent` | the count of the range, 8 for 7 |
| `branch-since-base.ts#buildCommits` | keep the newline before a commit's first path | 1 for 0 at the commit of the records |
| `branch-since-base.ts#buildCommits` | open a commit at the log's closing empty part | 1 for 0 at the commit of the records |
| `daemon-reads.ts#ReadsSubject.builtOf` | `0` for `count` where no directory stands | the case of S5 |
| `daemon-reads.ts#ReadsSubject.builtOf` | `count` for `null` where git fails | the stand-in case of S10, after it was added; the first case of S10 let it survive |
| `daemon-work-items.ts#WorkItemsSubject.workItemOf` | drop `buildCommits` from the message | the six cases of `daemon-reads-build-commits.test.ts` |
| `daemon-creation.ts` | `1` for `0` in the creation's reading | `daemon-creation.test.ts` *creates a work item and opens a pane* |

One run aimed at `builtOf`'s `return null` matched the `return null` of `tookOf` instead, which stands before the same kind of comment, and its red came from a name that does not exist there. It proved nothing of `builtOf`, and the two rows above for `builtOf` are the runs that did.

### What S8 holds, and what the measurement holds

`frame/design.md` S8 names `test/repositories.ts#traced` as the case's counter. The case counts with `test/daemon-run.ts#watchedGit` instead, as `daemon-reads-branches.test.ts` counts a read of the branches: `traced` reads a piece of work that ends, and asks a case that starts a daemon to close it inside that piece, while the case reads the processes of one `readLists` of a daemon that stays up between reads. The measurement of H2 counts with `traced`, around each `readLists`. That is a departure in the counter alone, judged against `frame/design.md` S8 and the docstring of `test/repositories.ts#traced`.

The case of S8 holds that a read where the head stayed starts the one `for-each-ref` and nothing else, and that a read where the head moved starts exactly one `log … --name-only`, named at the head's commit and not at the branch. That H1 adds at most one process to the read of a head that moved is the measurement's: 9 processes for each work item before and 10 after, 161 and 181 for twenty. The times of that measurement do not separate the two builds, since the load stood between 15 and 27 while other worktrees' work ran; `gaps.md` *Not verified* holds the time.

### The existing cases the field changed

The field is sent wherever a reading stands, so the cases that compare a whole work item name it: `apps/desktop/test/daemon-run.ts#WORK_ITEM_FIELDS` gains it, `daemon-creation.test.ts` and `daemon-reads-branches.test.ts` expect its value where they compare a whole work item, and `daemon-repositories.test.ts` leaves it out of an archived work item the daemon has not read. `daemon-creation.test.ts`'s look and `daemon-inbox.test.ts#asLooked` leave it out of the look, which is the daemon's half of S9: the look keeps no H1 (`daemon/last-look.ts` names each field it keeps). `daemon-reads-branches.test.ts` *reads a work item with no branch yet* gains `buildCommits: 1`, the arm of S5 for a work item with no branch.

### The runs of the set

`node apps/desktop/scripts/tests-reading.mjs` over the phase's six source paths printed 127 files, 102 of the layers `logic`, `process` and `pty` and 25 of the layer `app`, with the two new test files among the first. The 102 ran in one command. Seven cases failed: five compared a whole work item and were the changes above. Two failed under the load of that run of 102 files: `daemon-route-commit.test.ts` *tries a change whose commit keeps failing again after a wait that doubles*, whose third wait came short, and `pr-check.test.ts` *passes the records a cleared chain of two rounds*, which passed its 30 s bound only in the smaller run. Both passed when their files ran again at `271c6ed7`'s tree in one command of six files, with the four files whose cases were changed. Neither was run at the base, so whether either fails there under the same load is not known.

`OWLERY_BACKGROUND=1 pnpm run test:app` ran at `ada86182`, whose `apps/desktop/src` is that of `1028b433`, and exited 0: 23 files passed and 3 were skipped, `pane-session.test.ts`, `role-session.test.ts` and `screenshots.test.ts`, 257 cases passed and 11 were skipped. `pnpm run typecheck` exited 0 at `1028b433`.

### The run at a quiet load, which answers the gaps row of the read's time

`gaps.md` *Not verified* asked for the time of one read of the branches with the count of the build's commits, for branches of 500 commits against branches of 2, at a load near the 2 to 4 of issue #377's measurement. A crafter spawned for that run alone took it on 2026-12-02. It built two clones before it took the machine's lock, one at `9a244f98` and one at `b016eb04`. It measured at `b016eb04` and not at `1028b433`, because `4bdabaef` gave the count's `log` `--no-show-signature` after phase 2 closed, and `b016eb04`'s `apps/desktop/src` is that of `4bdabaef`. It took the lock at 01:57 and waited until the 1-minute load average stood under 4, at 02:22. It then ran the probe in the clone at `9a244f98` and in the clone at `b016eb04`, one after the other under `caffeinate -s -i`, and gave the lock back at 02:22:49. Both runs exited 0 with the probe's four cases passed. The load stood at 3.31 before the first run and 3.73 after it, and at 3.73 before the second and 7.90 after it.

The probe is phase 2's probe with two changes, and it is not committed. Each read is timed with `performance.now()` from the send to the socket's `message` event that delivers its `done`, so a time is no longer rounded up to the client's 20 ms poll. Only the first read of each kind is traced, for its processes, and it is not timed; the ten reads after it are timed with no trace.

The process counts are phase 2's: 1 and 9 for one work item before, 1 and 10 after, and 1 and 161 against 1 and 181 for twenty. Within the run at `b016eb04`, a read where twenty heads moved took a median of 312.9 ms for branches of 2 commits and 316.2 ms for branches of 500. So the length of the range does not show in the time, and what the count adds is its process. Against the run at `9a244f98` that read took about 70 ms more, near 3.5 ms for each work item whose head moved. The load rose through the second run, so this run does not tell how much of those 70 ms is the load's. The table and what the times show stand in `apps/desktop/measurements/daemon-git.md` *The read of the build's commits, issue #570*, which this run rewrote in place. No sentence of `docs/` states this cost, so no document changed.
