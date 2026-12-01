# Design: a stand-in for gh spins for ever once its case's folder is gone (#491)

## Grounding

The tree as read at `ab8999a9`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *Stand-ins* | Every stand-in is made through `standIn`, a hard link to the launcher's wrapper that sources `<file>.body`, so `$0` is the stand-in's own path inside the case's folder. The bar of H1 stands on that (G3). The rule of `## Rule changes` goes at the end of this section. |
| `docs/testing.md` *Waits* | A case waits on a state it can read, and a wait that measures time on purpose says so in a comment. The case of *Scope* item 2 takes the folder away only once it has read that the call waits (S1), and its 1-second bound is such a wait. A case removes a folder once every process that writes in it has ended, so the case stops a call it started by its process id before it removes anything (S3). |
| `docs/testing.md` *The layers* | The case of *Scope* item 2 starts a process and no daemon or pty, so its file names the layer `process`. |
| `docs/testing.md` *The runs of a work item* | The phase runs the files it changed and the files that read them, each under the launcher, and the typecheck. `test:app` is not owed, since no path the `test:app` entry of `Check inputs` selects changes. Phase 1's *Verified by* cell stands on this. |
| `docs/architecture.md` *Overall layout* | A file under `apps/desktop/test` stays under 1,000 lines, and a new subject stands in a module of its own. This places the case in a new file (`frame/plan.md` A9) and bounds what `apps/desktop/test/chain-run.ts` may grow by (G6). |

Facts the *Scope* edges, the decisions and the phase stand on:

| # | Fact | Label | Command or file |
|---|---|---|---|
| G1 | The lock's wait spins on once its folder is gone, and a bar on `$0` ends it. A stand-in made as a hard link to a wrapper that sources `$0.body`, holding the line `until mkdir "$d/lock" 2>/dev/null; do sleep 0.01; done` with the lock left standing, was called as `gh pr view <url>`. Its folder was then removed. The call still ran 1.5 s later and was killed by its process id. The same stand-in with `[ -e "$0" ] \|\| exit 1` inside the loop ended with exit 1 within those 1.5 s. | executed | `sh test_tmp_lock_wait.sh <dir>` in the framer's scratch folder `<scratchpad>/1796129243-a-gh-stand-in-spins-for-ever/frame/` |
| G2 | The search of S4 prints 15 lines: the lock's wait of `chain-run.ts#writeGhStandIn`, and 14 waits in `chain-gate.test.ts` (2), `chain-handover-pane.test.ts` (4), `chain-pull-request.test.ts` (1), `daemon-restart.test.ts` (1), `daemon-word.test.ts` (3), `daemon-work-items-pane-stage.test.ts` (1), `records-place.test.ts` (1) and `worktree-stands.test.ts` (1), all under `apps/desktop/test/`. *Scope* item 1 or 3 changes each line. The issue's own search prints 19 lines. The 4 more are waits that already hold `[ -e "$0" ]`: `chain-run.ts#heldGit`, the held call of `chain-run.ts#writeGhStandIn`, a hook of `daemon-route-commit.test.ts`, and `daemon-run.ts#heldGit`. | executed | the search under *User scenarios & acceptance*, and the issue's search, at `ab8999a9` |
| G3 | Under the launcher, a stand-in's `$0` is its own path, the hard link inside the case's folder, so `[ -e "$0" ]` is false once that folder is gone. Run any other way, `standIn` writes the script whole at the same path, with the same `$0`. | read | `apps/desktop/test/stand-ins.ts#standIn`; `apps/desktop/scripts/test-in-electron.mjs#STAND_IN` |
| G4 | In a command a case hands to `/bin/sh -c` through node's `spawn`, as a pane's command, a worktree's setup command or a broad gate's command is run, `$0` is `/bin/sh`. That file always exists, so a bar on `$0` there would never end the wait. | executed | `node -e` running `spawnSync("/bin/sh", ["-c", "echo \"$0\""])` printed `/bin/sh` |
| G5 | Done when 3's class was listed from what makes such a wait: a polling loop of a shell text sleeps in its body. `git grep -n 'do sleep' -- apps/desktop/test` printed 29 lines, each read. 15 are G2's. 10 already hold a bar: the 4 G2 names, and `chain-command-stages.test.ts` (1), `heavy-run.test.ts` (2), `suite-turn.test.ts` (2) and `role-bundle-app.test.ts` (1). 2 wait for a file to go, which ends once their folder goes: `fixtures/claude-auth-stand-in/claude` and `fixtures/sample-cli.sh`. 2 wait on no file: the `while :` loops of `chain-handover-cut.test.ts` and `daemon-panes-claude.test.ts`. The wider pattern `; do ` added only loops that wait on no file or read a stream: `fixtures/printer.sh`, the `while read` loops and a counting loop. | executed | `git grep -n -E 'do sleep\|; do ' -- apps/desktop/test` |
| G6 | `apps/desktop/test/chain-run.ts` holds 955 lines, and each other file *Scope* item 3 names holds between 174 and 791. A bar on a loop's own line adds no line. | executed | `wc -l` at `ab8999a9` |
| G7 | No `docs/README.md` stands, so no index of the policy root names the files of `## Rule changes`; they were picked from the listing of `docs/`. `docs/testing.md` has the edition `docs/testing.ko.md`, whose section *대역 스크립트* is *Stand-ins*. No `agentory/follow-up.md` stands. | executed | `ls docs`; `ls agentory` |
| G8 | The orphans the issue reports ran `/bin/sh …/T/owlery-work-items-*/gh/gh pr view …`. That is the folder `gh` that `chain-run.ts#standingWorld` makes for a world, beside the folders `gh-<n>` that `chain-run.ts#ghStandIn` makes. `writeGhStandIn` writes both, so one change reaches both. | read | the issue's body; `apps/desktop/test/chain-run.ts` |

## Scope

In scope:

1. **The lock's wait of the stand-in for `gh` ends once its script is gone**, in `apps/desktop/test/chain-run.ts#writeGhStandIn`, and the call then exits with a code other than 0 (S1, S2, H2). The change stays inside that unit, which #572 moves whole (`frame/plan.md` *Overlap with the release*).
2. **A case shows it**, in a new test file `apps/desktop/test/gh-stand-in.test.ts` of the layer `process`: S1, S2 and S3, on the stand-in as `ghStandIn` makes it.
3. **Every other wait of G2 holds the bar of H1**, in the eight test files G2 names. Each wait keeps what it does while its folder stands (S5).
4. **The rule of `## Rule changes`**: a wait for a file to come also ends once its folder is gone, so the next stand-in a case writes holds it.

Out of scope:

- **A lock a killed call left standing while its folder stands.** A call that a signal ended between its `mkdir` and its `rmdir` leaves the lock. The next call then waits until the case's cleanup removes the folder, and the bar of *Scope* item 1 ends it there. The case meanwhile fails on its own bound, which names the wait, so nothing outlives it.
- **Loops that wait on no file**, as G5 lists them, and the node stand-in `fixtures/claude-stand-in/prompt.cjs`, which an interval keeps alive. None waits on a file, so Done when 3's class does not hold them. Each is ended by its case's signal or its group's kill, and a test worker that dies before that leaves them running. *What the daemon could do beyond the issue* item 3 names this as an issue to file.
- **Waits for a file to go** (`while [ -e … ]`), which end once their folder is gone (G5).
- **The answers `hangs` and `stubborn` of the stand-in for `gh`**, each a `sleep 30` that ends by itself.
- **Moving the stand-in for `gh` into a module of its own.** #572 splits `chain-run.ts` by subject, after #564.
- **An older build.** The work changes the suite's harness alone. No message, stored format, product text or path of the app changes, so no older daemon or window meets it.

## What the daemon could do beyond the issue

Owlery's daemon runs the broad gate through its runner, so it knows the gate's process group, its start and its end, and it reads the machine's load. The orphans of the issue were found by hand, after 16 and 19 hours.

1. **Name what a gate's run left running.** Once the gate's command has ended, the daemon could list each process still in the gate's group, or still running a script under the run's temporary folders, with its age and its CPU time. It could write them into the gate's record and the chain's sentence. Not in scope: the daemon's code is not this work's subject. An issue to file.
2. **Tell load that leftovers make from load that work makes.** The daemon holds a gate for load, and #535 reruns a gate that failed while the machine was over its load. A spinning orphan whose parent is 1 and whose path is under `$TMPDIR/owlery-*` adds to that load. The daemon could name such processes when it holds or reruns a gate for load, so the load is read for what it is. Not in scope. An issue to file, read beside #535.
3. **Run each gate with a `TMPDIR` of its own.** Everything a run's cases make would then stand under one folder the daemon knows. After the run, every process whose arguments name that folder is a leftover, whatever loop it is in, the loops on no file that *Scope* puts out among them. Not in scope. An issue to file.

None of the three is cheap and inside this issue's scope, which is the suite's harness.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 The lock's wait ends once the folder is gone | Given a stand-in for `gh` made by `ghStandIn`, its lock left standing, and a call `gh pr view <url> --json …` that the case has read is waiting at that lock. When the case takes the stand-in's folder away from its path, its lock with it in the same step, then the call ends within 1 second with an exit code other than 0. The case reads that the call waits before it removes the folder, by a state it can read and not by a time, so a call that never reached the wait cannot pass the case. | The case of `apps/desktop/test/gh-stand-in.test.ts`, shown red with the bar removed from the lock's wait |
| S2 The wait holds while the folder stands | Given the same call waiting at the lock. While the folder stands, the call has not ended and has noted no call. Once the case removes the lock, the call takes its number and answers as the stand-in answers `pr view`. | The same case |
| S3 The case leaves nothing running | Where the call still runs at the case's end, as in the red run, the case stops it by its process id before it removes anything. No process the case started outlives it, whether it passed or failed. | The same case; the round reads its cleanup |
| S4 Every wait for a file to come holds a bar | After phase 1, the search below prints nothing. At `ab8999a9` it prints the 15 lines of G2. | The search below, run by phase 1 |
| S5 The other waits wait as they did | Each wait of *Scope* item 3 keeps waiting while its folder stands, until its file comes, so each case of the eight files passes as before. A bar on a folder the case removes before it lets the wait go would end the wait early, and that case would then fail. | The runs of the eight files under the launcher, in phase 1 |
| S6 Calls at once still take numbers one at a time | The watch calls `gh` for several pull requests at once. The bar changes nothing for a call whose folder stands, so each call still takes its number under the lock, and the cases that read the calls pass as before. | The runs of `daemon-pull-request.test.ts` and `chain-pull-request.test.ts` in phase 1 |
| S7 A run outside the launcher | `standIn` then writes the stand-in whole at the same path, with the same `$0` (G3), and S1 holds the same way. | read: G3 |

The search of S4, run from the repository's top:

```
git grep --no-color -n -P '^(?!.*(\[ -e "\$0" \]|\[ -d )).*(until mkdir|until \[ -[def] |while \[ ! -[def] )' -- apps/desktop/test ':!agentory/threads/1796129243-a-gh-stand-in-spins-for-ever'
```

It prints each line of `apps/desktop/test/` that opens a wait for a file, a folder or a lock to come and holds neither form of H1's bar. It keeps no line, so it has no keep file. Its pathspec holds no part of this work item's directory, and the exclusion stays in case a later change widens the pathspec.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The bar of a wait for a file to come.** Each such loop under `apps/desktop/test/` holds its bar on the loop's own line, in one of two forms. A loop inside a stand-in made by `standIn`, whose script stands under the case's folder, tests `[ -e "$0" ]`. A loop in a command the case hands to `/bin/sh -c` tests `[ -d <folder> ]`, where `<folder>` is the folder that would hold the awaited file, or a folder above it inside the case's temporary folder. It never tests `$0`, which is `/bin/sh` there (G4). The folder a bar tests is one the case removes only at its cleanup, or with its temporary folder. | The search of S4; the rule of `## Rule changes`; the round, which reads each bar against its loop |
| H2 | **The stand-in for `gh` where its script is gone.** A call waiting at the lock ends within one poll of the wait once its script is gone, with an exit code other than 0, and writes nothing. While the script stands, every call behaves as at `ab8999a9`. | The case of *Scope* item 2; a daemon of a case that still calls the stand-in after its case ended, which reads a failed `gh` |

## Rule changes

- add
  file: docs/testing.md
  section: Stand-ins
  to: **A stand-in's wait for a file to come also ends once the case's folder that would hold the file is gone.** A case can end and remove its folder while a call it started still waits, and a wait with no such bar then runs with no end, as an orphan of `launchd`. On 2026-11-30 two calls of the stand-in for `gh`, held at its lock, had run so for 16 and 19 hours (#491). The bar stands on the loop's own line. A stand-in script tests `[ -e "$0" ]`, since it stands under the case's folder. A command a case hands to `/bin/sh -c` tests that folder with `[ -d … ]`, since its `$0` is `/bin/sh`.
    check: apps/desktop/test/gh-stand-in.test.ts
- add
  file: docs/testing.ko.md
  section: 대역 스크립트
  to: **파일이 생기기를 기다리는 대역의 반복문은, 그 파일이 생길 테스트 폴더가 사라지면 함께 끝납니다.** 테스트가 끝나 폴더를 지웠는데 그 테스트가 시작한 호출이 아직 기다리고 있으면, 이런 조건이 없는 반복문은 끝없이 돌며 `launchd`의 고아 프로세스가 됩니다. 2026-11-30에는 `gh` 대역의 잠금에서 기다리던 호출 둘이 그렇게 16시간과 19시간을 돌았습니다(#491). 이 조건은 반복문과 같은 줄에 둡니다. 대역 스크립트는 테스트 폴더 아래에 있으므로 `[ -e "$0" ]`를 검사합니다. 테스트가 `/bin/sh -c`로 넘기는 명령은 `$0`이 `/bin/sh`이므로, 그 폴더를 `[ -d … ]`로 검사합니다.
    check: apps/desktop/test/gh-stand-in.test.ts

## Removes

- nothing
  why: The rule of `## Rule changes` replaces no check, gate or mark, since nothing in the tree held this class before it, and the 15 waits of G2 show what its absence cost. The comments at the waits that already hold a bar, such as the one in `apps/desktop/test/chain-run.ts#heldGit`, each say what their own stand-in does, so each stays. The bars of *Scope* item 3 carry no comment that restates the rule.

Framed 2026-12-01 by framer, before the build.
