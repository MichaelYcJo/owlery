# Design: a call the close ends between the gh stand-in's lock and its first trap leaves the lock, and every later call waits (#1493)

## Grounding

The tree as read at `d0c815568`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *Stand-ins*, the rule opening **A case makes each script it has something run through `apps/desktop/test/stand-ins.ts#standIn`.** | The stand-in for `gh` runs as `/bin/sh` text the launcher's wrapper sources, so G1's probe of the script's lines under `/bin/sh` reads the shell the cases run. |
| `docs/testing.md` *Stand-ins*, the rule opening **A stand-in's wait for a file to come also ends once the case's folder that would hold the file is gone.** | The lock's wait keeps its end where the stand-in is gone (*Scope* item 1, S4). |
| `docs/testing.md` *Waits*, the rule opening **A case waits on a state it can read** | The cases of *Scope* item 2 wait on marks the stand-ins on `PATH` write, and on no time. |
| `docs/testing.md` *The runs of a work item*, the rules opening **The test files that read given paths are what `node apps/desktop/scripts/tests-reading.mjs <paths>` prints**, **A phase that adds or changes a case of the layers `process`, `daemon`, `pty` and `app` runs its file slowed once before it hands back** and **A work item's whole suite runs in two places** | The runs of the phase's *Verified by* cell in `frame/plan.md`. |
| `docs/roadmap.md` *Releases and the tracker*, the bullet opening **Each release is built on a release branch of its own.** | "The first of those pull requests moves the version." The spawn gives the move to this work item (*Scope* item 4, H2). |
| `docs/architecture.md` *Overall layout* | A file under `apps/desktop/src` or `apps/desktop/test` past the guide that the change grows is named to the proofer (G6). |

The policy root is `docs/`, since `agentory/config.json` names no `Policy root`, and it holds no `README.md` index. The documents above were found by searching `docs/` for the stand-in's rules, and no document states the stand-in's lock.

**G1. What produces the symptom.** The producer is the lock's taking in the script `writeGhStandIn` writes, in `apps/desktop/test/chain-run.ts`, which is what the issue asks to change. Read: the script takes the lock with `until mkdir "$d/lock"` and arms its first trap two lines later, so no trap stands between the `mkdir` that made the lock and the trap. A SIGTERM that lands there ends the call by the signal's default action, and nothing lets the lock go. Executed on 2026-12-18 under the framer's scratch directory: `python3 -I test_tmp_1493_lock.py <dir>`, which writes the script's lock lines as the tree holds them, and again with round 3's lines of G8, each as a `/bin/sh` script with a `mkdir` first on `PATH` that makes the lock and then waits on a mark, sends SIGTERM to the call's process group, and then starts a later call. The base form ended by the signal (return code -15), the lock stood, and the later call was still waiting after 2 s. Round 3's form exited with 143, no lock stood, and the later call answered with 0. A call that waits at a lock a second folder holds and that the signal ends exited with 143 in round 3's form and left that lock standing, and ended by the signal (-15) in the base form. A call no signal reaches answered with 0 in round 3's form and left no lock.

**G2. How the daemon ends a call.** Read in `apps/desktop/src/daemon/github.ts`: a call runs `detached`, so it leads its own process group, and the limit or the caller's `ended` signal sends SIGTERM to the group once and SIGKILL `GATE_KILL_AFTER_MS` later (`apps/desktop/src/daemon/gate.ts`, 2000 ms) unless the call exited. `whyFailed` words an end by a signal as "the signal SIGTERM ended <name>" and an end with code 143 as "<name> exited with code 143". A structural assumption of *Scope* item 1 and H1: one SIGTERM reaches a call per close.

**G3. Who reads how a call of the stand-in ends.** Executed on 2026-12-18: `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/chain-run.ts` printed the test files that read the stand-in, of the layers `logic`, `process`, `daemon`, `pty` and `app`, `apps/desktop/test/gh-stand-in.test.ts` and `apps/desktop/test/pull-request-comments-view.test.ts` among them. A `grep` of those files for `the signal `, `signalCode`, `signal: "` and `143` printed no case that asserts how a call of this stand-in that the close ended at its lock ended. The cases that read "the signal SIGTERM ended gh …" (`apps/desktop/test/pull-request.test.ts`, `apps/desktop/test/issues.test.ts`, `apps/desktop/test/shared-github-dialog.test.ts`) run stand-ins of their own. The grep is a sample of the readers, and the run of every listed file is what holds S5.

**G4. The class: a shell lock that later calls wait on.** Executed on 2026-12-18 at the repository's top: `git grep -n -F 'mkdir "$' -- apps/desktop/test apps/desktop/scripts scripts` and `git grep -n -F "mkdir '" -- apps/desktop/test apps/desktop/scripts scripts`. They printed the lock of `apps/desktop/test/chain-run.ts`, a one-time mark of `apps/desktop/test/watch-merge.test.ts` that no call waits on and none lets go, and an error text of `apps/desktop/test/daemon-files.test.ts`. The search is a sample on one spelling of a lock, and it found one lock that later calls wait on.

**G5. The version move.** Executed on 2026-12-18: `gh pr diff 1492`, the merged pull request that carried release 0.10.2's move, changed in `apps/desktop/package.json` the `version`, and in `.github/workflows/owlery-inspection.yml` the step's name `the check, at Owlery <version>` and its two clone lines `--branch v<version>` and `--branch release/v<version>`. Read: `apps/desktop/test/records-place-workflow-text.test.ts` reads the `version` of `apps/desktop/package.json` in the tree and holds the workflow to the text `apps/desktop/src/daemon/records-place.ts` writes for it, so the step's name moves with the clone lines. Executed on 2026-12-18: `git ls-remote origin refs/tags/v0.10.3 refs/heads/release/v0.10.3` listed the release branch and no tag. Executed on 2026-12-18: `node apps/desktop/scripts/tests-reading.mjs apps/desktop/package.json .github/workflows/owlery-inspection.yml` printed every test file `git ls-files 'apps/desktop/test/*.test.ts'` lists. `apps/desktop/package.json` stands in the `test:app` and `install` entries of `Check inputs` in `agentory/config.json` (read). Structural assumptions of *Scope* item 4.

**G6. The size of the files the work grows.** Executed on 2026-12-18: `wc -l` gave 605 lines for `apps/desktop/test/chain-run.ts` and 399 for `apps/desktop/test/gh-stand-in.test.ts`. `scripts/file-sizes.mjs` sets the guide at 800 lines and the limit at 1000 (read).

**G7. No lock the system lets go is at hand.** Executed on 2026-12-18: `command -v flock` exited 1 on the framer's Mac, so the macOS the suite runs on offers no `flock` command to a `/bin/sh` script. The ground of the row "Replace the folder lock" of `frame/plan.md` *Alternatives considered*.

**G8. Round 3 of #1444's review.** Read on 2026-12-18 with `git show` from #1444's work item branch on `origin`, which no `main` or release ref holds: its finding 2 states this window, ran its probe under the launcher (`node scripts/test-in-electron.mjs`) and gives the script lines that *Scope* item 1 takes, with a case. `git diff` of `apps/desktop/test/chain-run.ts` between that round's target and `d0c815568` changes no line of the lock's taking or of the first trap (executed).

## Scope

In:

1. **The stand-in takes its lock so that a call the close ends lets it go.** In the script `writeGhStandIn` writes, in `apps/desktop/test/chain-run.ts`, a trap armed before the lock's wait notes an end, and the `mkdir` runs in a subshell that ignores SIGTERM, so no signal ends it once it runs. A call ended while it waits holds no lock and exits with 143. A call ended after its `mkdir` made the lock and before its second trap stands lets the lock go and exits with 143. From the second trap on, the script keeps its traps as they stand. H1. S1, S2, S3, S4.
2. **Cases in `apps/desktop/test/gh-stand-in.test.ts`** hold S1 and S2, each red at `d0c815568`. The file's header comment, which counts its cases by kind, says what the two cases hold.
3. **The files that read `apps/desktop/test/chain-run.ts` still pass** (S5). A case among them that reads the end of a call ended at the lock by the signal is changed to read exit 143, and the phase record names it.
4. **The version moves to 0.10.3**, the version the milestone `release: 0.10.3` names (read 2026-12-18), in the places G5 lists. H2. S6, S7.

Out:

- **A call SIGKILL ends while it holds the lock.** No trap runs on SIGKILL. The daemon sends it `GATE_KILL_AFTER_MS` after the SIGTERM (G2), and a call that held the lock at the SIGTERM ends within one step of its script once the fix stands, so no case meets it.
- **The daemon's own calls of `gh`.** The stand-in is the suite's, and `apps/desktop/src/daemon/github.ts` keeps how it ends a call and words the end (G2).
- **Other stand-ins.** G4 found no other lock that later calls wait on.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 Ended after its `mkdir` | Given a call of `gh pr view` whose `mkdir` made the lock and has not ended, when SIGTERM reaches the call's process group, then the call exits with 143, no lock stands, and a later call of `gh pr view` answers with 0. | A case in `apps/desktop/test/gh-stand-in.test.ts` with a `mkdir` first on `PATH` that makes the lock and waits on a mark, red at `d0c815568` (the call ends by the signal, G1). |
| S2 Ended while it waits | Given a lock another call holds and a call waiting at it, when SIGTERM reaches the waiting call's process group, then the call exits with 143 and the lock it did not take still stands. | A case in `apps/desktop/test/gh-stand-in.test.ts`, red at `d0c815568` (the call ends by the signal, G1). |
| S3 No signal | Given a call no signal reaches, the call takes the lock, its number, its notes and its answer as before. | The cases of `apps/desktop/test/gh-stand-in.test.ts` that stand at `d0c815568`. |
| S4 Folder gone | Given a call waiting at the lock, when the case removes the stand-in's folder, then the call ends within one poll with a code other than 0 and prints nothing. | The case of `apps/desktop/test/gh-stand-in.test.ts` that opens "ends a call that waits at its lock within a second of its folder's removal". |
| S5 Readers | Every test file that reads `apps/desktop/test/chain-run.ts` passes with the stand-in of *Scope* item 1. | The files `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/chain-run.ts` prints, run as `frame/plan.md` *Phases* row 1 names. |
| S6 The version | Given the tree after the phase, `apps/desktop/package.json` and `.github/workflows/owlery-inspection.yml` stand as H2 states. | `apps/desktop/test/records-place-workflow-text.test.ts`, which reads both files in the tree. |
| S7 The pin | The workflow's clone of the tag fails while no tag `v0.10.3` stands, and its clone of the release branch succeeds. | The two clone commands of H2, run as `frame/plan.md` *Phases* row 1 names. |

## User flow

The work changes no flow a user follows: it changes a stand-in of the suite and the version the release carries.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | How a call of the stand-in for `gh` ends after the work: a call that SIGTERM to its process group reaches at any step from its wait at the lock to the release of the lock after its count exits with code 143, holds no lock once it exited, and leaves standing a lock another call holds. A call whose stand-in folder is gone while it waits exits with 1. A call no signal reaches ends as at `d0c815568`. | The daemon's ends of a call (`apps/desktop/src/daemon/github.ts`) in the cases of the files G3 lists, and the builds of the release's other items whose cases call the stand-in (`frame/plan.md` *Overlap with the release*). |
| H2 | After the phase, `apps/desktop/package.json` holds `"version": "0.10.3"`, and `.github/workflows/owlery-inspection.yml` is the text `apps/desktop/src/daemon/records-place.ts` writes for `0.10.3`: the step `the check, at Owlery 0.10.3` clones `--branch v0.10.3`, and where that fails, `--branch release/v0.10.3`. | The running app's version, which the update compares and "About Owlery" names; the package workflow's check of a tag against the version; the check `inspection` of each pull request into the release branch; every other work item of the release, which takes both files when it merges the release branch; the settle of the release. |

## What the daemon could do beyond the issue

- **Name a lock that no call holds when a case ends.** `beyond the scope`. The stand-in's cleanup reads the calls a case made, and could also fail a case whose stand-in folder still holds `lock` once no call of the stand-in runs, so the next window of this kind shows as that sentence and not as a later wait's timeout. The lock would then name its holder, which changes the lock's form. Draft follow-up written.

## Rule changes

- nothing
  why: no document of `docs/` states the stand-in's lock; the work brings the stand-in to `docs/testing.md` *Stand-ins* as written, and the version move follows `docs/roadmap.md` *Releases and the tracker* as written.

## Removes

- nothing
  why: the lock's taking is rewritten in place and keeps each of its ends (S3, S4); no case, reader, rule, copy or mechanism goes, and the work adds no gate, check or mark.

Framed 2026-12-18 by framer, before the build.
