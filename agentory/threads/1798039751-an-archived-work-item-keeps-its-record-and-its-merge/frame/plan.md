# Implementation Plan: an archived work item keeps its record and its merge

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The three issues are one pull request of three phases | A review that grows holds back a phase that is done. | chosen, because each phase is one crafter's spawn, no other work item waits for a part, and phases 2 and 3 change the same reader. The cut stands under *Phases* |
| An archived work item's pull request is read while a resting chain waits for it, and only then | A chain that has not reached its build yet waits for nothing, so the merge is read only once it rests. | chosen, because the wait is what makes the read worth its call, and F7 of `frame/grounding.md` shows that the hold's turn knows each wait |
| Where an issue has more than one work item, each archived one that has not merged is waited for | One more read at each rest wait. | chosen, because the hold passes on whichever of them merges |
| The read of a waited-for work item is a module of its own that writes nothing to GitHub | None found. | chosen, on F8 and F12 of `frame/grounding.md` |
| The next read of a waited-for pull request comes after the watch's rest wait, whatever its checks say | A build starts up to that wait after the merge, as it does today for a work item that is not archived and whose checks have settled. | chosen, because only the merge matters here, and the wait that stands is kept |
| The store keeps a copy of the directory of records, and the lists read it (H1) | The copy costs disk for as long as the store stands. | chosen, because it shows the same record once git dropped the archived commit, where a read of the commit shows none (`frame/grounding.md` F4, F5) |
| The record of a removed work item is read once the stores are known, and never from its folder | A folder a person made at the path would answer for it, and a read before the stores are known drops the times. | chosen, on F2 of `frame/grounding.md` |
| A record that was not read changes no stored time | None found. | chosen, because a later start may read it (R6) |
| `apps/desktop/src/daemon/archived-issue.ts` is renamed, and its reads of a commit become a module that phase 3 uses (H2) | A larger diff of moved lines. | chosen, because the old name would be false, and a second reader of the same thing would drift |
| The issue of a folder gone by hand is the one last read, and the branch is read at the start alone | A branch that gains an `issue.md` while the daemon runs is read only at its next start. | chosen, because the folder's own answer is newer than any commit, and no timer then asks git |
| A branch name another work item of the repository holds answers for neither the look nor the issue | A person who gave two work items one branch on purpose gets the answer of today. | chosen, on F11 of `frame/grounding.md` |
| How the watch learns that the waits changed | A wait that begins and arranges no turn of the watch is read late. | left to the build: no other person, program or phase reads the call, and M1 and M2 hold the result |
| How the start reads the earlier stores and the branches side by side inside the five seconds | A repository with many of one kind delays the other. | left to the build: nobody reads the order, and I5 holds the bound |
| The words of the sentence of M6 and of each log line | None found. | left to the build: M6 fixes what the sentence names, and no program reads either |
| Which calls of `gh` the archived read makes, among those that only read | A call more at each rest wait. | left to the build: nobody reads the calls, and M5 names what is not asked |
| Each further comment that states an old fact | A comment stays false. | left to the build: the proofer stands on it, and reads it in the phase record of the phase that changes the fact, `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

The narrow runs are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file the phase changes or adds, with those that read the archive, the lists, the watch or the releases among what `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suites those files belong to are `pnpm --filter @owlery/desktop run test` and `pnpm --filter @owlery/desktop run test:app`. In each phase's run on the real path git is real and GitHub alone is a stand-in, since no case may reach it.

The build merges the release branch before phase 1, for the merged work of #281, which changes the store of the times and the documents.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A build that waits for an archived work item starts once that work item's pull request merged, and an archived work item nobody waits for costs no read of GitHub (#1884). *Scope* item 1 and its comments of item 5; the items of `## Rule changes` on the paragraph of a build that waits, with its `check:` line. | The narrow runs. On the real path: a daemon case on the world of `apps/desktop/test/daemon-prerequisites.test.ts` that archives the first work item with its folder removed while its pull request is stored open, has the stand-in for `gh` read the merge, and waits for the build to start, with a restart between (M1, M2), and that reads the stand-in's calls before the wait begins and after it ends (M3, M5). M4, M6 and M7 by rows of the watch's, the look's and the hold's own files. New daemon cases stand outside `apps/desktop/test/daemon-pull-request.test.ts`, which has 978 lines of 1,000. | |
| 2 | nothing | The archived screen shows the same decisions, questions, steps and times of a work item whose folder an archive removed before and after a restart, also once git dropped its commit, and for an archive an earlier build made (#1878). *Scope* items 2 and 3 and their comments of item 5; H1 and H2; the items of `## Rule changes` on the paragraph of the store, with its `check:` line. | The narrow runs. On the real path: a daemon case that archives over the client's own messages, deletes the branch and has git drop the commit, starts the daemon again on the same run folder, and compares the work item of the two lists (R1, R2), and one over an earlier build's store (R5). R3 by the case that stands, R4 and R9 by cases of the store, R6 by the module's own file, R8 by a daemon case. | 6c4a857d6 |
| 3 | H2 | A work item whose folder a person removed by hand counts toward its release, in the running daemon and after a restart (#1877). *Scope* item 4 and its comments of item 5; the items of `## Rule changes` on the paragraph of a milestone's issues. | The narrow runs. On the real path: a daemon case that removes the folder of a release's work item, reads the lists, starts the daemon again, hands the lists to the row's function and sends the press (I1), with I2 and I4 beside it. I3 and I5 by the module's own file, I7 by a case of the close. | 0a18cc0d9 |

**Where it is cut if it grows.** Phase 1 shares no source file's subject with the other two, so it is the part to cut. Where a chain of findings reaches its third finding, or a phase needs a second spawn, phase 1 merges first as this work item, with #1884 alone, and #1878 with #1877 goes to a work item of its own, whose frame is phases 2 and 3 of this one. #1878 and #1877 are not cut apart, since phase 3 stands on H2.

## Overlap with the release

Read on 2026-12-24: each work item's issue, and its frame's files as they stood in its worktree, none of them committed. #1892's design named its files. The designs of #1876, #1855, #1271 and #1875 named none yet, and #1894 had none, so their rows stand on the issues.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1894 | `apps/desktop/src/daemon/daemon-pull-request.ts`, where it adds one step before a return of the merge's read, and this work the call of its new module. | #1894 | Its fix is one step, and no line is shared. The file has 963 lines of 1,000, so whichever comes later counts them again. |
| #1892 (with #1510) | `apps/desktop/src/daemon/daemon-pull-request.ts`, in the stage and the store of a merged read, `apps/desktop/src/daemon/pull-request-watch.ts`, and `docs/architecture.md` with its edition, in other paragraphs. | #1892 | It changes the pull request stage in more places, and this work adds one branch to the read and one input to a predicate, which is the cheaper side of a merge. Where this work is cleared first, it does not wait. |
| #1271 (with #1084) | `apps/desktop/src/daemon/daemon.ts`, if this work reads the records of archived work items there once the stores are known. | either | Each adds to the start of the daemon in its own place. |
| #1875 | `docs/architecture.md` and its edition, in other paragraphs. | either | No source file is expected to be shared. |

#1876 changes a pane's terminal and #1855 the window's lists, and neither meets this work. #281 has merged into the release branch, and the build takes it with the base.

## Operational impact

No migration, no environment variable, no dependency and no change of the protocol. The first start after the update writes a copy of its records into each store of a work item archived before it, inside the run folder. A daemon of an earlier build passes over the copy. This pull request carries no version move.

## Judgments of the run

Which prefix the pull request's title takes: `fix:`.

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | Which prefix the pull request's title takes: `fix:`. | Each of the three issues reports something the daemon loses of a work item, and none asks for a new act. | `skills/commit-pr-convention/SKILL.md` |
