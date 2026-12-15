# Implementation Plan: a ready worktree whose removal git refused or a stop cut stays on the disk unlocked, and no start removes it (#1327)

## Technical context

The tree as read at `a8777687a`.

- `apps/desktop/src/daemon/ready-worktree.ts`, the keeper of ready worktrees: its removal, the drop, the start, the take and the make. What produces the symptom there is `frame/design.md` G3, and the removals it enumerates are *Scope* item 1.
- `apps/desktop/src/daemon/ready-worktrees-file.ts`, the keeper's file, whose shape an earlier build reads (G5).
- `apps/desktop/src/daemon/worktree-loss.ts`, which holds git's removal of a worktree that the keeper and the work items share.
- `apps/desktop/src/shared/protocol-machine.ts`, `apps/desktop/src/daemon/daemon-machine.ts`, `apps/desktop/src/renderer/view/machine.ts` and `apps/desktop/src/renderer/machine.ts`, the Machine message and its dialog (G6).
- `README.md` and `README.ko.md`, the paragraph opening **The ready worktree holds its disk at all times**.

What git does with a locked, refused or broken worktree is G4, measured with git 2.54.0.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| **List before every removal.** The keeper names every ready worktree it is about to remove in the file's list, whatever the store keeps, and the start tries each listed one (H1). | A write of the file that fails is logged, and the keeper holds the list in memory alone; a stop after it leaves the worktree named nowhere. The next row keeps git's lock on it then. | chosen: it is the one way a start visits a repository the store no longer keeps (G3), which path 1 needs, and the one record of a take git refused, whose own move had unlocked the worktree first. |
| **Remove under git's lock.** `git worktree remove --force --force`, with no unlock first (H1). | None found: G4 shows it removes a locked and an unlocked worktree alike, and refuses what the single force refuses after an unlock. | chosen: git's lock names a refused or cut ready worktree until git has removed it, so the start's search by lock finds it where the file was lost or its write failed, and the person's `git worktree list` shows it locked. It also asks git once where the keeper asked twice. |
| **Keep the search by lock** at the start, beside the list. | The search finds no worktree whose lock is gone. | chosen: its premise, that a ready worktree the keeper did not remove still holds its lock, is now true of every removal (the row above, G4). It is also what finds a ready worktree after the file is lost, which #135 built it for. |
| **Remove under git's lock alone**, with the list kept for the turn-off of a repository the store no longer keeps, as round 5's second way. | Path 1: the start forgets a repository the store no longer keeps, so no later start visits it, and its locked worktree stays (G2, case A). A refused take leaves the worktree its move had unlocked. | rejected |
| **List alone, keeping the unlock**, as round 5's first way. | A failed write of the file, or a lost file, followed by a stop between the unlock and git's removal, leaves an unlocked worktree that no record names, as today. | rejected |
| **Leave it, and say in `README.md` how to find it**, as round 5's third way. | 435 MB of each such worktree stays on the disk until the person reads the README; the issue's *Done when* is not met. | rejected |
| **Repair and try once more** on any refusal of a worktree git lists, and read the second removal's result (H1). | A refusal that a broken `.git` file did not cause costs one more git command and one more refusal. | chosen: G4 shows the repair turns a gone or wrong `.git` file into a removal, and changes nothing a removal reads on a sound worktree. The second removal's result is read in place of repair's exit, which was 1 where the repair worked. |
| **Repair only where git's message says "validation failed"** | git's messages are in the language and the words of the person's git, so a match on them misses a refusal it should catch, or fires on one it should not. | rejected |
| **Delete the folder in the daemon**, as with `rm -r`, where git refuses. | A delete by path removes whatever stands there, and a cut take's folder is a work item's folder. G4's refusal by permissions would refuse the daemon's own delete too, since the daemon runs as the person. | rejected |
| **Say it in the Machine dialog** (H3, `frame/design.md` `## Rule changes`). | A person who never opens the dialog does not see it. Q1 offers a notification beside it. | chosen: the dialog already states the free disk and the worktrees that stand, and it is the one place that names a worktree of a repository Owlery no longer keeps. |
| **Say it in the repository's settings**, in the ready worktree's state and its sentence. | A repository removed from Owlery has no settings, and path 1 is that case. | rejected |
| **Say it in the daemon's log alone.** | Nobody reads the log, so the worktree is retried in silence, which the issue's last *Done when* item refuses. | rejected |
| **Find the leftovers by their folder's name**, an unlocked worktree whose folder starts with `.owlery-ready-`. | The daemon would take a folder a person named so for a ready worktree, which `docs/architecture.md` *State lives in three places* rules out by having it know one by its lock alone. | rejected: the tag `v0.8.0` stands at `a8777687a`, of 2026-12-16, and its GitHub Release read as a draft that day (`gh release view v0.8.0`), so few such leftovers can stand, and `README.md` says how to remove one (*Scope* item 5). |
| **Where the double `--force` is passed** | | left to the build: through the removal `apps/desktop/src/daemon/worktree-loss.ts` holds for the work items too, given a way to force twice, or by the keeper's own call of git. No other person, program or phase breaks either way, since git runs the same command and the work items' removals keep theirs. |
| **The file the new cases of the keeper stand in, and where they go if `apps/desktop/test/ready-worktree.test.ts` would pass 1,000 lines** (G7) | | left to the build: no other person, program or phase breaks either way, since each case runs in the layer `process` wherever it stands, and `apps/desktop/test/file-sizes.test.ts` refuses a file past the limit whichever is chosen. |
| **A listed worktree whose folder and whose repository's main checkout are both gone** | | left to the build: whether it stays listed. No person, program or phase breaks either way: no folder of it stands, so nothing is said, and git's record went with the main checkout or waits on a volume the person unplugged. |
| **How the screenshot run's scene makes a ready worktree the daemon could not remove** | | left to the build: no other person, program or phase breaks either way, since the proofer reads the same dialog in the shot. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The daemon names each ready worktree in its file before it removes it, removes it under git's lock, repairs a broken `.git` file and tries once more, and tries what is left again at the next start, for a repository it keeps or no longer keeps. *Scope* items 1, 2 and 3; H1 and H2. The case pins `## Removes` names are changed as that table states. | In `apps/desktop`: `node scripts/test-in-electron.mjs test/ready-worktree.test.ts test/ready-worktree-decisions.test.ts test/daemon-ready-worktree.test.ts`, with each further file `node scripts/tests-reading.mjs <the paths the phase changed>` prints; `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs <each file of the layers process and daemon the phase changed>`, once; `pnpm run typecheck`. On the real path, for *Done when* items 1 and 2: the daemon built by `node build.mjs <folder>` into the crafter's scratch folder and run as its `daemon.js` under the app's Electron with `ELECTRON_RUN_AS_NODE=1`, its run folder and worktrees' folder in the scratch folder, over a repository there, driven by a client's messages. (a) The daemon's process group killed while git removes the ready worktree of the switch's turn-off: before the next start the file lists the worktree and git lists it locked, and after that start it is gone. (b) A repository removed from Owlery while its ready setup runs, the process group killed during the turn-off's wait, and a folder put in place of the worktree's `.git` file: after the next start the file lists the worktree and git lists it locked; with the `.git` file put back, the start after it removes the worktree. (c) After a kill as in (a), the worktree's `.git` file deleted: the worktree is gone after the next start. | `68a15ee9c` |
| 2 | H2 | The Machine dialog names each ready worktree the daemon could not remove, with its folder, why, and what the person does by hand, and the documents say so. *Scope* items 4, 5 and 6; H3; every operation of `frame/design.md` `## Rule changes`. | In `apps/desktop`: `node scripts/test-in-electron.mjs test/view-machine.test.ts test/machine.test.ts test/daemon-machine.test.ts test/ready-worktree.test.ts`, with each further file `node scripts/tests-reading.mjs <the paths the phase changed>` prints; `OWLERY_TEST_SLOW=1` once over each file of the layers process, daemon and app the phase changed; `pnpm run typecheck`; `node scripts/test-in-electron.mjs test/machine-dialog.test.ts`, the built-app file, after `node build.mjs`. The screenshot run, `pnpm --filter @owlery/desktop run screenshots`, through the runner, for the view `machine`, with its shots committed in the work item's folder `screenshots/`. On the real path, for *Done when* item 3: a case of `apps/desktop/test/machine-dialog.test.ts` through the built app, whose run folder's file lists a ready worktree whose removal git refuses (a folder in place of its `.git` file): after the daemon's start the dialog shows the caption "Ready worktrees not removed" and a row with that folder and git's line; with the folder removed by hand and the daemon started again, the dialog shows neither, and the file lists nothing. | |

The two phases are one pull request. Where the work must be cut, phase 1 merges alone: it meets the issue's first two *Done when* items, and phase 2 then takes its own issue for the last one.

## Overlap with the release

Read on 2026-12-16: the issues of the milestone `release: 0.9.0` by `gh issue list`, #1324's body by `gh issue view`, and the remote's branches by `git branch -r` after `git fetch --all --prune`, which held no branch of another item of the release. #1324 changes `apps/desktop/src/main/update-trust.ts` and `apps/desktop/src/main/update-source.ts`, which this work does not touch, and none of the other items' titles names the keeper of ready worktrees, the Machine dialog or `ready-worktrees.json`. None meets this work.

## Operational impact

- The file `ready-worktrees.json` keeps its shape; a daemon of release 0.8.0 reads what this build writes (`frame/design.md` G5). No migration, no new dependency, and no new variable.
- The daemon runs `git worktree repair` and the double `--force` of `git worktree remove`, within the git 2.31 the daemon already needs (G9).
- The release's first pull request moves the version and the inspection workflow's pin, as the milestone's description and `docs/roadmap.md` *Releases and the tracker* state. This plan holds no phase for it. Where the orchestrator orders this work item first, it writes that as a correction row, with the phase that carries `changelog.md` and the version read from `apps/desktop/package.json`.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
