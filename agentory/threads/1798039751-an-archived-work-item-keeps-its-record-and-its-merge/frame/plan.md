# Implementation Plan: an archived work item keeps its record, and one whose folder is gone its issue

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| #1878 and #1877 are one pull request, and #1884 another | Two frames state facts of one archive. | chosen on 2026-12-24, once phases 2 and 3 were built and phase 1 waited for #1892 and #1894: the finished part merges first, and phase 1 shares no source file's subject with it |
| The store keeps a copy of the directory of records, and the lists read it (H1) | The copy costs disk for as long as the store stands. | chosen, because it shows the same record once git dropped the archived commit, where a read of the commit shows none (`frame/grounding.md` F4, F5) |
| The record of a removed work item is read once the stores are known, and never from its folder | A folder a person made at the path would answer for it, and a read before the stores are known drops the times. | chosen, on F2 of `frame/grounding.md` |
| A record that was not read changes no stored time | None found. | chosen, because a later start may read it (R6) |
| `apps/desktop/src/daemon/archived-issue.ts` is renamed, and its reads of a commit become a module that phase 3 uses (H2) | A larger diff of moved lines. | chosen, because the old name would be false, and a second reader of the same thing would drift |
| The issue of a folder gone by hand is the one the work item last named, and the branch is read at the start alone | A branch that gains an `issue.md` while the daemon runs is read only at its next start. A person who takes `issue.md` out of a standing folder and later removes the folder sees the earlier issue again. | chosen, because the folder's own answer is newer than any commit, and no timer then asks git |
| A branch name another work item of the repository holds answers for no issue | A person who gave two work items one branch on purpose gets the answer of today. | chosen, on F11 of `frame/grounding.md` |
| How the start reads the earlier stores and the branches side by side inside the five seconds | A repository with many of one kind delays the other. | left to the build: nobody reads the order, and I5 holds the bound |
| Each further comment that states an old fact | A comment stays false. | left to the build: the proofer stands on it, and reads it in the phase record of the phase that changes the fact, `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

The narrow runs are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file the phase changes or adds, with those that read the archive, the lists, the watch or the releases among what `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suites those files belong to are `pnpm --filter @owlery/desktop run test` and `pnpm --filter @owlery/desktop run test:app`. In each phase's run on the real path git is real and GitHub alone is a stand-in, since no case may reach it.

The build merged the release branch before phase 2, for the merged work of #281, which changes the store of the times and the documents.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 2 | nothing | The archived screen shows the same decisions, questions, steps and times of a work item whose folder an archive removed before and after a restart, also once git dropped its commit, and for an archive an earlier build made (#1878). *Scope* items 2 and 3 and their comments of item 5; H1 and H2; the items of `## Rule changes` on the paragraph of the store, with its `check:` line. | The narrow runs. On the real path: a daemon case that archives over the client's own messages, deletes the branch and has git drop the commit, starts the daemon again on the same run folder, and compares the work item of the two lists (R1, R2), and one over an earlier build's store (R5). R3 by the case that stands, R4 and R9 by cases of the store, R6 by the module's own file, R8 by a daemon case. | 6c4a857d6 |
| 3 | H2 | A work item whose folder a person removed by hand counts toward its release, in the running daemon and after a restart (#1877). *Scope* item 4 and its comments of item 5; the items of `## Rule changes` on the paragraph of a milestone's issues. | The narrow runs. On the real path: a daemon case that removes the folder of a release's work item, reads the lists, starts the daemon again, hands the lists to the row's function and sends the press (I1), with I2 and I4 beside it. I3 and I5 by the module's own file, I7 by a case of the close. | 0a18cc0d9 |

Phase 1, #1884, was cut out on 2026-12-24 into a work item of its own, before anything of it was built. The phases keep their numbers. #1878 and #1877 are not cut apart, since phase 3 stands on H2.

## Overlap with the release

Read on 2026-12-24: each work item's issue, and its frame's files as they stood in its worktree, none of them committed. The designs of #1876, #1855, #1271 and #1875 named no file yet, so their rows stand on the issues. #1892 and #1894 meet #1884 alone, whose own frame holds their rows.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1271 (with #1084) | `apps/desktop/src/daemon/daemon.ts`, if this work reads the records of archived work items there once the stores are known. | either | Each adds to the start of the daemon in its own place. |
| #1875 | `docs/architecture.md` and its edition, in other paragraphs. | either | No source file is expected to be shared. |

#1876 changes a pane's terminal and #1855 the window's lists, and neither meets this work. #281 has merged into the release branch, and the build takes it with the base.

## Operational impact

No migration, no environment variable, no dependency and no change of the protocol. The first start after the update writes a copy of its records into each store of a work item archived before it, inside the run folder. A daemon of an earlier build passes over the copy. This pull request carries no version move.

## Judgments of the run

Which prefix the pull request's title takes: `fix:`.

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | Which prefix the pull request's title takes: `fix:`. | Each of the two issues reports something the daemon loses of a work item, and none asks for a new act. | `skills/commit-pr-convention/SKILL.md` |
