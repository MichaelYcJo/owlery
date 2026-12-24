# Implementation Plan: the reads of a branch's changes write nothing and miss no submodule

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A `git diff` that reads the worktree runs on a copy of the index with `--no-optional-locks`, by one module four readers call | A copy per read costs one more git and one file copy, on an index as large as the repository's list of files | chosen: it is the means the tab "Files" uses already, and git gives no option that keeps the list right and writes nothing (F1, F3, F4 of `frame/grounding.md`) |
| A copy that fails for another reason than an index that is not there fails the read | A read that failed before only where git failed now also fails on a full disk | chosen: git reads a missing copy as an empty index, so the tab would say that nothing changed |
| The daemon applies H1 where its reading git starts, and not at each caller | The arguments git gets are not those the caller wrote, so a reader of a call does not see the option there | chosen: every read there is and every later one holds the rule, and the start states it. The check's `gitcmd.py` holds its other rules on settings the same way |
| H1 gives a `diff` with no revision no option, and one with one revision `untracked` | Two values and an exception are more to read than one value for all | chosen: a pointer that a commit or the index moved is named by every read, and what the worktree alone holds stays under the person's setting. A single value would mark submodules for people who set nothing, or list what cannot be staged (F9, F10) |
| H1 stands in `pr-check/lib/gitcmd.py` and in no module of its own there | The module holds a rule that is no key | chosen: its subject is the command whose output a script reads the same under any setting, and the check's readers already build theirs through it. In the daemon no module has that subject, so `submodule-pointers.ts` is new |
| The signature of the two new modules' functions, and whether a failed command's message quotes the option | A caller in another file passes other arguments | left to the build: each caller is in the same phase, and no program reads such a message |
| Each further text that states a rewritten fact, outside `docs/`, which the searches of the design did not print | A comment says that a caller passes the option, or that a read writes the index | left to the build: the proofer stands on the list of what was found, in `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

Each test file runs as `cd apps/desktop && node scripts/test-in-electron.mjs test/<file>`. Each phase also runs `node scripts/documents-check.mjs` from the top and `pnpm --dir apps/desktop typecheck`, and the files `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, except that phase 2's change of `bounded-git.ts` reaches nearly every file, so phase 2 runs the files its cell names and the broad gate runs the rest.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Reading what a worktree changed leaves its index, the index's lock and its submodules' indexes as they were. *Scope* items 1 and 2, R1, S1 to S4 and S10 | The files `diff-reads`, `file-reads`, `index-acts`, `commit-reads`, `worktree-loss`, `worktree-archive`, `merge-pass-stages`, `take-base`, `daemon-diffs` and `daemon-files` (`.test.ts`), and the new module's own. On the real path for #1204: a running daemon over a real worktree with a stale index is asked for the source "unstaged" and one file of it through its socket, and the index's bytes are compared | b38fb4a53 |
| 2 | nothing | The daemon names a moved submodule pointer in every read of what a commit or the index changed, whatever the settings say. *Scope* item 3, H1, the parts of R2 under `apps/desktop`, S5 but for the check, S6, S8 and S9, and the daemon's half of S7 | The new file `submodule-pointers.test.ts`, which holds H1 command by command and S5 to S9 on real repositories, and the files `bounded-git`, `branch-since-base`, `commit-reads`, `round-commits`, `small-change`, `inspection-state`, `diff-reads`, `file-reads`, `index-acts`, `hand-commit`, `merge-drops`, `merge-resolution`, `merge-take-back`, `release-settle-github` and `release-settle-worktree` (`.test.ts`). On the real path for #783: the prompt of a round and of an inspection as the chain command writes them for a branch that moved a hidden pointer | 21dbd7946 |
| 3 | H1 | The pull request check names it too, and the documents say so. *Scope* items 4 and 5, `## Rule changes`, the part of R2 under `pr-check/`, R3, and the check's half of S5 and S7 | The new file `pr-check-submodules.test.ts`, which holds H1 as `gitcmd.py` builds it and runs `chain_check.py` as its own process, as GitHub does, over the history of S7 under each of the two settings and under none, and every other `pr-check*` file with `reach-guard` and `tests-reading` (`.test.ts`). That process is the run on the real path for #783's second *Done when* | 8e7a0ff44 |

The two issues fall apart. Phase 1 settles #1204 and shares no handover and no source file with the others; phases 2 and 3 settle #783 and go together, since the daemon and the check have to answer one history alike. One pull request holds the three, as each is small. Where phase 1 or phases 2 and 3 are held up in review, the other part merges first as a pull request of its own.

## Overlap with the release

Read on 2026-12-25: no frame of the other items held a scope yet, so the rows stand on their issues, and #1940's on its branch.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1940 | `apps/desktop/src/daemon/worktree-loss.ts`, where this work adds one option to a `git status` | #1940 | It is of the release before this one |
| #1824 | `pr-check/`: that work changes how the check reads the commits a round names, or makes a join in the daemon, and says in `docs/` how; this one changes how the check's git is built. `docs/aicd.md` in both where that work writes there | #1204 with #783 | The smaller change. Each read #1824 adds then names a submodule with nothing done for it. This work edits no line of `chain_check.py`, so the other order costs a merge of the documents alone |
| #1977 | `docs/aicd.md` *The three states, as Owlery reads them* and its Korean edition, where that work changes what lapses an inspection and this one adds a paragraph | either | No sentence is shared. The one that comes second merges the base |

#1978 with #1969 and #1982, #1981, #1971 and #705 meet no file and no rule of this work, as their issues stand.

## Operational impact

No migration, variable or dependency. A cleared inspection of an open pull request whose branch moved a hidden pointer after it reads as lapsed once the update runs, which is what it is. A repository's workflow runs the check of the release it pins, so until the pin moves, the daemon names such a pointer and the check on GitHub does not. This pull request carries no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-12-25 | A read that compares a commit with the worktree takes `--ignore-submodules=untracked` and no other read does, as the frame has it. Phase 2 also takes the read of hunks under the person's `diff.submodule`, from *What the daemon could do beyond the issue*: a pointer's hunk reads the same under each value. | #783 asks that every read of the paths a branch changed names a moved pointer, which `untracked` does for each pointer moved in a commit, in the index or in the checkout. Under `diff.submodule=log` the window says something false of the source, and one option at the place phase 2 makes closes it. | #783's *Done when*; `frame/grounding.md`; `docs/roadmap.md` *Releases and the tracker* |
| 2026-12-25 | What the reading of the frame against the issues proposed: 1 proposal, 1 agreed, 0 rejected: the read of hunks under `diff.submodule`, in the row above. | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | Which prefix the pull request's title takes: `fix:` | Reads of a branch's changes write an index and miss a moved submodule; no feature is added. | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
| 2026-12-25 | The option that has a pointer's hunk read the same under each value of `diff.submodule`, which the row above gives phase 2, stands in phase 1's `DIFF_OPTIONS`. Phase 2 adds the cases of it alone. | Under `diff.submodule=diff` git runs a diff inside the submodule and writes its index, so S3 failed without the option | `trail/phases/phase-1.md` |
