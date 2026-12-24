# Implementation Plan: a branch's rename is told as it ended, and its routing is committed again

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| After a rename that did not end with exit 0, the daemon reads the two refs and the worktrees' heads, in the same turn, and decides from them alone | A read that itself fails gives no answer. The rename is then answered with git's words, as today | chosen: git's exit code does not say which part failed (`frame/grounding.md` F1, F8 to F10). New standing, old gone and no worktree on old is a rename. So is a new name the worktree stands on beside an old name that a commit made anew meanwhile, and the answer then names both. Any other state in which old stands is none, and every other state is put back. The refs are read after exit 0 too (amended 2026-12-24 by the orchestrator, by `trail/phases/phase-1.md`). |
| Where git left the branch half renamed, the daemon puts old back, with the hooks off and under a limit of its own: by `git branch -m <new> <old>` where git had made the new name, which moves the branch's log and each worktree's head back with it, and otherwise by creating old at its commit (amended 2026-12-24 by the orchestrator, by `trail/rounds/round-1.md`: a transaction that deletes the new name deletes the log git had moved to it) | A commit made in the worktree while neither name stood makes old anew with no history. Git then refuses the putting back, and the commit it would have stood at is named in the answer | chosen: it works while the lock that stopped git still stands (F11). It makes old only where old does not stand, so it overwrites no commit. Only exit code 0, with the old name standing, is taken for success; any other is judged by what stands, since a held lock of `config` fails it after the move: what stands afterwards answers. |
| A limit of 60 seconds for the commands of one turn, ended by the bounded runner of a commit | A hook of a ref's transaction that needs longer is ended each time | chosen: git's own part takes hundredths of a second (F14), and git's own waits for a lock are far below the limit (F15). It is the time the turn's other writer gives a command (F16). What hangs is a hook of the repository, which Owlery does not run or change, so a limit is the answer that is left, and A4 to A7 say what stands after it. |
| The new branch of a creation is made and tracked by two commands, and removed only after the first exited 0 | A making that the limit ended after git had made the branch leaves the branch. The refusal then says that git was ended, and the next creation checks the branch out | chosen: the first command's exit code is what says that the branch is the daemon's to remove (F6). |
| `done` carries a sentence | A client that does not read it shows nothing | chosen: the act was carried out, so it is no error, and the person still reads what git left. |
| The structure that stays: the person's word keeps its turn, its pass and its waits, and gains one more thing that is owed | A record and a routing owed at once are one commit, so a hook that refuses one holds the other | chosen: that is so today where both are owed (F20). Its premise, that the two commits wait for the same causes, was checked (F21). |
| The daemon reads HEAD's routing only where the worktree's routing or the branch's head is another than at its last read | A work item with a directory costs one more git at the first read and at each new head | chosen: the record's reading follows the same rule, and no process is added to a read that finds nothing new. |
| A failure to commit the name marks no line of the inbox | A person who does not open the view does not see it | chosen: #1873 asks for the view, and the wait of a route's change marks no line either. |
| The words of each sentence, the name of the option that shortens the limit, and which function reads the refs | | left to the build: no other program reads the words, and the cases pin them beside the code. |
| How a case holds the lock through the whole command, and which file holds the cases of A1 to A9 | | left to the build: no other party reads it. The turn's cases stay in `apps/desktop/test/config-turns.test.ts`, which `docs/architecture.md` names. |
| Each further comment or import that names a unit *Removes* lists | | left to the build: the proofer reads which ones it rewrote in `trail/phases/phase-1.md` and `trail/phases/phase-2.md` under `## What this phase found`. |

## Phases

The narrow runs of a phase are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and each test file the phase changes or adds, with those that read the changed subject among what `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The suites those files belong to are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`. The broad run answers for the files a phase does not run.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A rename of a branch is answered by what the branch is called, and a rename, a removal or a creation's branch that git does not finish gives its turn back and says why (#1926). *Scope* items 1 to 4, H1, the first `change` item of `## Rule changes` in each edition, and the third row of `## Removes`. | The narrow runs. #1926's *Done when*, on the real path: A1 by a running daemon, a client that sends the window's own message, real git and a real `config.lock`; A5 and A7 the same way with a real hook that does not end. A2 to A4, A6, A8 and A9 by their cases on real git. H1 by a case of the built window that reads the status line. | `8e17a493e` |
| 2 | nothing | A renamed branch's routing whose commit was refused, or held by a session, is committed later by itself, and the work item's view says that it waits and why (#1873). *Scope* items 5 and 6, H2, H3, the other `change` items of `## Rule changes`, and the other rows of `## Removes`. | The narrow runs. #1873's *Done when*, on the real path: B1 and B2 by a running daemon, real git and a `pre-commit` hook that refuses and is then removed; B2 also by a case of the built window. B3 to B6 by their cases. The cases of `apps/desktop/test/daemon-release-left-out.test.ts` that rename beside a refusing hook stay green. After the phase, `pnpm --filter @owlery/desktop run screenshots`, since both phases change paths its entry of `Check inputs` selects. The work item commits a shot only where a view that is captured reads otherwise. | `f9d2c3058` |

Each phase is one crafter's spawn. Phase 1 is a new module of about 100 lines with its cases, and changes in about eight files. Phase 2 changes about six files. The two are one pull request. Where the work has to be cut, phase 1 merges first, with #1926 alone, and phase 2 follows as #1873's own pull request. Neither stands on the other. They share `apps/desktop/src/daemon/daemon-work-items.ts`, where the rename calls both, `apps/desktop/src/shared/` and the two editions of `docs/architecture.md`.

## Overlap with the release

Read on 2026-12-24: each item's issue and its worktree. #1301 held its change. #1922, #1807, #1928 and #1008 held a frame's first lines alone, and #1899 and #1907 held none, so their rows say what their issues lead to.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1922 | Likely `apps/desktop/src/daemon/daemon-word.ts` and `apps/desktop/src/daemon/daemon-reads.ts`: it has readers of a record take the branch where the folder is gone. This work adds a reading beside the record's. A work item whose folder is gone owes no name, since nothing starts in it | #1926 | Phase 2's change in that file is one reading and its calls. #1922 changes how several readers find a directory, so it merges the base once and reads this one with the others. |
| #1807 (with #660) | Likely `apps/desktop/src/daemon/daemon-word.ts` or `apps/desktop/src/daemon/decision-record-text.ts`: a judgment that no commit holds. This work leaves what a word is as it stands | either | The one changes what the daemon does with a block of its own in the record, and the other adds the routing. |
| #1008 (with #1788, #1847) | `apps/desktop/test/daemon-work-items.test.ts`, whose case of a rename #1847 names | #1926 | #1008 repairs how the case waits, and does so once over the rename as it then stands. Phase 1 adds its cases in a file of their own where it can. |
| #1301 | The two editions of `docs/architecture.md`, and `apps/desktop/src/daemon/daemon-reads.ts` where phase 2 needs it | #1301 | It is in review and belongs to the release before this one. |

#1899, #1907 and #1928 lead by their issues to the pull request's watch, the reading of an inspection and the release's dialog, and share no source file with this work.

## Operational impact

No migration, no new dependency and no new environment variable. The daemon and the window of neighbouring builds read each other as `frame/design.md` *User scenarios & acceptance* states in its last row. A repository whose `reference-transaction` hook needs more than 60 seconds has Owlery's renames and removals of a branch ended. A name that an earlier build left uncommitted is committed once a daemon of this build reads that work item, and that commit moves the branch's head.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | Which prefix the pull request's title takes: `fix:`. | A rename is answered with an error over a branch that was renamed, and a refused commit is tried by nobody. | AgenticSeal's `skills/commit-pr-convention/SKILL.md` |
