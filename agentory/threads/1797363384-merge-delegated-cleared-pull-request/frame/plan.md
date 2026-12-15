# Implementation Plan: the daemon merges a cleared pull request into the release branch where the person delegated the merges (#918)

## Technical context

The tree as read at `f2c9e03b5`, the work item's routing commit on `a8777687`.

- `apps/desktop/src/daemon/chain/pull-request.ts`: `mergeOwed`, the conditions of the watch's merge (`frame/design.md` G1, G8).
- `apps/desktop/src/daemon/daemon-pull-request.ts`: the watch's turn and its read that merges (G1, G10).
- `apps/desktop/src/daemon/pull-request-watch.ts`: the watch's decisions around `mergeOwed`, the memory of a merge asked among them.
- `apps/desktop/src/daemon/daemon-merge-pull-request.ts`: the person's press of "Merge" (G2).
- `apps/desktop/src/daemon/github.ts`: `checksOf`, the read of `inspection`, `repositoryFacts` and `mergePullRequest` (G2, G4, G12).
- `apps/desktop/src/daemon/check-failures.ts`: the failed-check events, which read the stored checks (G14).
- `apps/desktop/src/daemon/daemon-creation.ts`: the order in which a hand-over makes work items (G11).
- `.github/workflows/owlery-inspection.yml` and `.github/workflows/check.yml`: the workflows whose runs the reads meet (G4, G6).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Change what the merge reads of GitHub: the method from the base's rules, the newest run of each check, the runs of the head and the base's tip (`frame/design.md` *Scope* items 1 to 4). | A read GitHub does not answer holds a merge that would have gone through. A2, A5 and A7 hold with a sentence and read again at the next read of the watch, so the hold lasts no longer than GitHub's silence. | chosen: each of the four producers in the design's account of what produces the symptom stands in the repository, in a read the daemon makes, and G3 to G8 show each with a run. |
| Fix the symptom alone: run again a check GitHub cancelled, or merge where GitHub's `mergeStateStatus` reads `CLEAN`. | A rerun of a superseded `records` run does nothing, since the run that replaced it already passed (G4), and the merge stays held. `CLEAN` reads no check the base does not require, and this repository requires none (G3), so a merge goes through a failing `check`. | rejected: the producers stand in the daemon's own reads, so the frame changes them (*A fix of a symptom is framed only after what produces the symptom is named*). |
| Keep the person's default method for every merge. | For this repository the default reads `MERGE` and a release branch allows `squash` alone (G2, G3). GitHub refuses the merge, or lets the admin bypass the rule and lands a merge commit on the release branch; which of the two was not run. | rejected: the base's rules state the method the repository wants, and the person's default is a habit of the account. |
| Always squash, whatever the base. | A merge into a base that allows `merge` alone, as the default branch here does (G3), is refused, and a person whose repository holds no rule gets squashes where the press merged by commit before. | rejected: H1 gives `squash` where the rules ask it and keeps the person's default where they ask nothing. |
| Read the method the rules allow for the watch's merge alone, and leave the press on the person's default. | A press into this repository's release branch asks `--merge`, and the class of the defect stays in the press (contract rule 12). | rejected: both merges read the method from one producer, `repositoryFacts`, so the fix covers both. |
| Read a run that a later run of the same check replaced as pending, not as unread. | A superseded run stays in the list, so the line names a check that runs while none does, and a check cancelled with no runner and never run again holds the line at "running" for good (#1079's comment of 2026-12-15). | rejected: H2 reads the newest run, which is what GitHub would run again. |
| Read a cancelled run as passed. | A job no runner took, cancelled and never run again, passes, and the merge goes through with a job that never ran. | rejected: H2 keeps a newest run that concluded `CANCELLED` failed, as today. |
| Read the check suites of the head, not its Actions runs, for a run that has not listed its jobs. | GitHub makes a suite for an app that can post checks and may never post one, and such a suite reads `queued` for good, which would hold every merge of the repository. Whether GitHub makes such suites here was not run, and none stands on G5's commit. | rejected: H3 reads the runs of Actions, which every workflow on the head has, and the rollup covers each other app once it posts. |
| Hold the merge on the checks the base requires alone. | This repository requires none (G3), so the hold would never hold. | rejected: the checks a repository runs are the ones the issue asks to pass. |
| Merge a pull request whose head lacks the base's tip, as GitHub allows. | Once one pull request of a release merges, the next merges on checks that ran against a base without it, so a combination no check ran reaches the release branch. GitHub runs no check again when the base moves (G8). | rejected: the practice the daemon takes over merges only a head that holds the tip (#1081's body). `frame/questions.md` Q1 offers this to the person until #1081 lands. |
| Bring a held pull request up to the tip in this work: merge the base into it, run its gate and checks again, and merge it. | The pull request grows into #1081's queue, and the merge that #1107 is framed on waits for both. | rejected: #1081 holds it. This work's hold names the base, so the queue starts from it. |
| Keep the merge in the watch of each pull request, and order the merges into one base there (H5). | Two subjects that merge, the watch and the press, each keep the order, so a third that merges into a base, #1107's, has to take its turn too. | chosen: the premise that keeps the structure is that the watch already reads every delegated pull request whether or not a window is connected (G1), and a release's work items are the work items of its base (#919 H2), so one order per base covers a release. H5 names #1107 as a reader. |
| Replace the merge in the watch with a release's own subject that merges the release's work items in their order. | A pull request then has two paths that can merge it, the watch's and the release's, until the watch's merge goes, and a delegated work item whose base is no release's loses its merge. | rejected: the premise above holds, and a base is all a release adds to the order. |
| Order the merges into one base by a new block of `frame/plan.md`, such as `merge-after:`, written from *Overlap with the release*, or read that table's *Merges first* cells. | The table is prose, and `docs/architecture.md` states that the daemon reads a frame's order from the `build-after:` block alone. A cell of *Merges first* predicts which item clears first, so a hard wait on it holds a cleared pull request behind one still in review. | rejected: an item's build already waits for each item its `build-after:` block names to merge, so its merge comes after theirs, and H5 orders the rest. The tree answered the issue's "in the order the frames give" by this row (`frame/questions.md`, its head). |
| Among merges owed into one base at once, take the work item made first (H5). | Two work items that two separate creations made, in the opposite order of their release, merge in the order of their creation. | chosen: a release's hand-over makes its work items in the person's order (G11), and either order leaves the second to A7's hold. |
| Place the method, the runs, the tip and the order in modules of their own (`frame/design.md` *Scope* items 1, 3, 4 and 5). | Four small files where one would do. | chosen: each is one judgment of its own (*A new subject lives in a module of its own*). |
| Add the reads to `github.ts` and the order to `daemon-pull-request.ts`. | `github.ts` already stands past the guide of 800 lines (G12), and each file would answer for more than one subject. | rejected: as the row above. |
| Change `checksOf` and the read of `inspection` in `github.ts`, where they stand. | `github.ts` grows past its 823 lines. | chosen: the change is of those two units' own reading and adds no subject, and the proofer judges the file's growth by `node scripts/file-sizes-notice.mjs --grew`. |
| Which field tells the run GitHub created last of two runs of one check (H2), and of one workflow (H3). | Either way the cases of A3, A5 and A6 hold the result. | left to the build: no other program, person or later phase reads the field, only the result H2 and H3 state. |
| Whether the reads of H1, H3 and H4 share calls, and in which order the watch asks them. | Either way A1 to A7 hold, and G16's limit counts at most three calls a read. | left to the build: no other program, person or later phase reads the order of the calls. |
| Whether `apps/desktop/test/fixtures/sample-gh/gh` answers the reads H1, H3 and H4 add. | A case of the built app that merges through it holds the merge where it does not. | left to the build: the cases that use it decide, and a change of that file runs the screenshot run by the paths of `Check inputs` in `agentory/config.json`, which no reader breaks on. |
| The names phase 1 exports from `merge-method.ts`, `head-runs.ts` and `base-tip.ts`, which phase 2 imports. | Phase 2 imports a name phase 1 did not write. | left to the build: phase 2's builder reads them in `trail/phases/phase-1.md` under `## What this phase found`, where phase 1 writes each. |
| Each further place outside the policy root that states the method or the checks this work changes, beyond those G15 names. | A comment or a sentence still says the default method or every check. | left to the build: the proofer of each round reads it in `trail/phases/phase-N.md` under `## What this phase found`, where the phase that finds such a place writes it. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Owlery reads, for a pull request, the merge method its branch takes, which runs of its checks count, whether every Actions run on its head has ended and passed, and whether its head holds its branch's tip; and the work item's line and failed-check events count the newest run of each check. *Scope* items 1, 2, 3 and 4, and items 7 and 9 for what those four touch; H1, H2, H3 and H4. | In `apps/desktop`: `node scripts/test-in-electron.mjs` with each test file that `node apps/desktop/scripts/tests-reading.mjs <the phase's paths>` prints, of every layer, the built-app files among them; `OWLERY_TEST_SLOW=1` with each file of the layers `process`, `daemon` and `pty` the phase adds or changes; `pnpm run typecheck`. The run on the real path, read-only against this repository's GitHub with the person's `gh`, through the phase's own functions: the method of `release/v0.9.0` reads `squash` and of `main` reads `merge` (A1); #1326's head reads `passed` and inspected, with its cancelled `records` unread (A3); #1326's head reads its runs ended and passed (A5). | 9ece98194 |
| 2 | H1, H2, H3, H4 | Owlery's merge of a delegated pull request takes its branch's method, waits until every run on the head has ended and passed and the head holds its branch's tip, and asks one merge into a branch at a time, the work item made first going first; a person's press of "Merge" takes the branch's method and its turn the same way. *Scope* items 5, 6, 7, 8 and 9; H5; the operations of `## Rule changes`. | In `apps/desktop`: `node scripts/test-in-electron.mjs` with each test file that `node apps/desktop/scripts/tests-reading.mjs <the phase's paths>` prints, of every layer, the built-app files among them; `OWLERY_TEST_SLOW=1` with each file of the layers `process`, `daemon` and `pty` the phase adds or changes; `pnpm run typecheck`; `pnpm --filter @owlery/desktop run screenshots` where the phase changes a path the `screenshots` entry of `Check inputs` in `agentory/config.json` selects. The promises of A1, A5, A7 and A9 that a merge goes through on GitHub have their run on the real path in `frame/questions.md` Q2, since a merge leaves the machine and a person takes that act; the daemon cases with a stand-in `gh` hold them until then. The rules of `## Rule changes`: the cases each check line names, which read the documents in the tree. | 705b25a5b |

## Overlap with the release

Read on 2026-12-16. The branches of #71, #74, #1098, #1324 and #1327 held their `routing.md` alone, no other item of the release had a branch, and no frame of the release stood.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #72 | #72 starts a fix from a failed-check event, and this work changes which runs make one (H2). | #918 | The reader merges after the change it reads, so #72's frame reads H2 as it stands. |
| #71 | #71's issue returns what others write on a pull request through the watch of an open pull request (#70), which this work changes in `apps/desktop/src/daemon/daemon-pull-request.ts` and `apps/desktop/src/daemon/github.ts`. Its frame does not stand, so where both change is read from its issue. | #918 | #1107 is framed on this work's merges and builds on them, and this diff is the smaller of the two on the watch, so the merge of the base falls in #71's rounds, which #71 spends anyway. |
| #1107 | #1107 merges the release's pull request into the default branch with H1, H3, H4 and H5. | #918 | #1107 is framed after this frame is committed and reads its handovers (the release's milestone description, track 4). |

#74, #1098, #1100, #1324, #1327 and #1082 were read from their issues, and none meets this work: they change usage, budgets, an update's unpacking, a ready worktree and two open decisions, and no file or check this work changes. #1081 and #1079 stand outside the release and take this work's H4 and H3.

## Operational impact

- No migration, no new environment variable and no new dependency. No message and no field of the store changes (A12).
- The daemon calls three more endpoints of GitHub's REST API through the person's `gh`, all reads: the rules on a branch, the Actions runs of a commit, and the comparison of a commit with a branch. A read of the watch calls them only where a merge is owed on every other condition (G16).
- An account that cannot read the rules on a branch gets no method, and its merges hold with a sentence (G17).
- This pull request does not carry the release's version move: the release's milestone gives that to the first item of its first track to merge.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
