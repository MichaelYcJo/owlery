# Design: cases that fail under load (#441, #443, #444, #448)

Issues #441, #443, #444 and #448. Each names a case that failed under load or on the hosted runner and passed alone. #452 (merged 2026-11-29 as `c60416ab`) met part of each issue's *Done when* and left the rest to counts of runs. This design names, for each item of each issue, the change or the dated count that meets it, and frames the change that is still owed: the case that read `daemon.log` once (#441's comment of 2026-11-30, and #563, which names the same case), a case that pins #452's order of the daemon's signal handlers, and a measurement of #448's cause.

## Grounding

The tree as read at `92536634`, the branch's head, cut from `origin/release/v0.3.2` at `5e71528b`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/roadmap.md` *Releases and the tracker*, the bullet "A case that fails under load or on the hosted runner and passes alone gets an issue that finds its cause, and the load is not its cause until a run shows it." | Each cause below stands on a run (G1, G4). #448's cause is measured before a rule names it (*Scope* item 3, `frame/questions.md` Q1). The same bullet sends each failed gate run to its case's issue, which is what the counts of G6 read. |
| `docs/roadmap.md` *Releases and the tracker*, the bullet "A pull request closes an issue only where it meets every item of the issue's *Done when*, and the judgment that closes it says how it reads each item." | H1 gives the reading of every item of each issue, and the line `pr.md` carries for it, `Closes #N` or `Part of #N`. |
| `docs/testing.md` *Waits*: "A case waits on a state it can read" | The case of *Scope* item 1 waits for the line it reads, not for `daemon.json` alone. |
| `docs/testing.md` *The runs of a work item* | A phase runs the files it changed, each under its suite's command, a built-app file with `OWLERY_BACKGROUND=1`. No phase runs a whole suite or the broad gate: the orchestrator runs those. |
| `docs/architecture.md` *Overall layout* | The preload of *Scope* item 2 stands in a file of its own. `apps/desktop/test/daemon-restart.test.ts` holds 491 lines and stays far under 1,000. |
| `CLAUDE.md` *Framing and research* | The part *What the daemon could do beyond the issue* below. |

### What the reads and probes showed

Every probe ran from a `git clone --no-local` of this branch at `92536634` under `<scratchpad>/1796129242-flaky-cases-under-load/frame/clone`, with `node_modules` linked read-only from `/Users/yc/Documents/GitHub/owlery-wt-570`, built with `node build.mjs` there. Each daemon ran under that clone's Electron with `ELECTRON_RUN_AS_NODE=1`, as `daemon-restart.test.ts` starts it. No broad gate of this framer ran; other agents' work loaded the machine (10 cores).

| # | Fact | Label | Command or file |
|---|---|---|---|
| G1 | **The case of `apps/desktop/test/daemon-restart.test.ts` named *holds no such line where the daemon starts on a run folder without a daemon.json, or on one whose daemon.json names a daemon that still answers*, here the case of two starts, reads the log before the second daemon has written its line** (#441's comment of 2026-11-30). A probe ran the case's steps 40 times: two daemons on one run folder, each awaited by `daemon.json` naming it, then one read of `daemon.log`. At a 1-minute load of 127 at the start and 125 at the end, 3 of the 40 reads found one `listening on` line where two were due. In those 3, the second line was there 3, 20 and 7 ms after the read. | executed | `test_tmp_listening.mjs` in the scratch directory, `sysctl -n vm.loadavg` before and after |
| G2 | `apps/desktop/src/daemon/main.ts` writes `daemon.json` (`writeDiscovery`) and only then logs `owlery daemon <pid> listening on 127.0.0.1:<port>`. The `ended without stopping` line is logged before `writeDiscovery`. The SIGTERM and SIGINT handlers are set before `writeDiscovery` since #452. | read | `apps/desktop/src/daemon/main.ts` |
| G3 | **No program reads the `listening on` line against `daemon.json`.** The words stand in `apps/desktop/src/daemon/main.ts` and in the case of two starts, and nowhere else under `apps`, `docs` and `scripts`. The app reads `daemon.json` for the daemon's address, and reads `daemon.log` only for its last line when the daemon did not start (`apps/desktop/src/main/daemon-client.ts`). In `daemon-restart.test.ts` the log is read at the stop line after the process is gone, at the `ended without stopping` line, written before `daemon.json`, and in the case of two starts, the one read of a line written after `daemon.json`. | executed | `git grep -n 'listening on' -- apps docs scripts`; `git grep -n 'daemon\.log' -- apps/desktop/test apps/desktop/src` |
| G4 | **A case can hold #452's order of the handlers, and tells the two orders apart at every run.** A preload given by `NODE_OPTIONS=--require <file>` wraps `fs.renameSync` so that the daemon sends itself SIGTERM as it renames its `daemon.json` into place. With the order at `92536634`, 10 of 10 daemons exited with code 0 and wrote one stop line. With the two `process.on` lines moved back after `writeDiscovery` in a copy of the clone, 10 of 10 were ended by the signal itself (`code null, signal SIGTERM`) and wrote no stop line. Electron run as Node takes the preload. | executed | `test_tmp_signal_at_discovery.cjs` and `test_tmp_signal_run.mjs` in the scratch directory, against `dist/daemon.js` and a `dist-old/daemon.js` built from the edited copy |
| G5 | **#441's stop-line case has passed in 30 runner runs in a row.** `check` ran 46 times on 2026-11-29 to 2026-12-01 at heads that hold `c60416ab`. Its `app` job, which runs every built-app file, `daemon-restart.test.ts` among them, failed 3 times: run 46280263434 (2026-11-29 15:46 UTC), whose log GitHub no longer serves, and runs 46575101484 and 46638909584, whose logs show `daemon-restart.test.ts` passed and other files failed. After run 46280263434, through run 46645804492 (2026-12-01 12:24 UTC), the job ran 30 times to a result and `daemon-restart.test.ts` passed in each: 28 that passed and the 2 failed ones. | executed | `gh run list --workflow check.yml --created '>=2026-11-29'`, `git merge-base --is-ancestor c60416ab <head>`, `gh run view <id> --json jobs`, `gh run view <id> --log-failed` |
| G6 | **32 broad gates ran the suite at commits that hold #452, and no failure of #443's case or #444's cases was reported.** The run blocks of every `trail/gate.md` committed since 2026-11-28 name 32 runs, from `d35c2bd9` (2026-11-29) to `a48c693b` (2026-12-01), at commits that hold `c60416ab`. Each run's change touches paths outside `docs/`, `agentory/`, `CLAUDE.md` and the READMEs, so the gate ran the suite. Neither #443 nor #444 holds a comment, and no other issue names their cases' words. A `trail/gate.md` holds the run that passed, and a failed run is reported on its case's issue (the roadmap's bullet above), so these counts read the issues for the failures. The records do not name the machine a gate ran on. | executed | `git log --all --since=2026-11-28 -- 'agentory/threads/*/trail/gate.md'`, `git show` of each, `git merge-base --is-ancestor c60416ab <run>`, `git diff --name-only`; `gh issue view 443 444 --json comments`; `gh search issues` for the cases' titles |
| G7 | #452 changed what #443's and #444's first items ask. `apps/desktop/test/timer-bounds.ts#leastSpan` gives a chain of timers' least span and says why, and `apps/desktop/test/pull-request.test.ts` takes its bound from it. #452's design named #444's cause with its probe: the app's main process was still running at the 10 s bound, so the case had not read the process table too soon (`git show c60416ab:agentory/threads/1795938782-load-flaky-cases-find-their-causes/frame/design.md`, *What each cause is*). `apps/desktop/test/built-app.ts` waits `APP_END_MS` for the main process and for its helpers. What starves the main process is #451's, in the milestone `hardening`. | read | the files named, and `gh issue view 451` |
| G8 | Where the issues' cases stand now. #444's: `apps/desktop/test/role-bundle-app.test.ts`, *the built app's notice of an old CLI* and *the built app's notice of a kept repositories file*. #448's: `apps/desktop/test/worktree-setup.test.ts` *copyIncluded*, layer `process`, with its own 30 s; `apps/desktop/test/daemon-word-questions.test.ts`, the case that refuses an `answerQuestions` that leaves an open question out, layer `pty`; and `apps/desktop/test/theme-controls.test.ts`, the case of the rename field, layer `app`. | executed | `git grep -n` of each case's words; the first line of each file |
| G9 | **Spotlight does not index the system's temporary folder on this Mac now, and does index the worktree.** `mdfind -onlyin` finds no item in the user's temporary folder (`getconf DARWIN_USER_TEMP_DIR`, which holds 200 `owlery*` entries) or in `/private/tmp`, and finds files in `/Users/yc/Documents/GitHub/owlery-wt-441`. Indexing is enabled on the data volume. So the setting #448 describes holds today, and a run in a folder Spotlight indexes can be made inside the worktree and not inside a scratch directory under `/private/tmp`. | executed | `mdfind -onlyin <folder>`, `mdutil -s /System/Volumes/Data` |
| G10 | #563 names the case of G1, with the cause G2 states, in the milestone `hardening`. Its *Done when*: the case waits for the second line, or the daemon logs before it writes `daemon.json`; and the case passes under the same load that failed it. | executed | `gh issue view 563` |
| G11 | The policy root has no index: `docs/README.md` does not stand, so the `file:` of `## Rule changes` is picked from `docs/` itself. `agentory/follow-up.md` does not stand. | executed | `ls docs agentory` |

## Scope

In:

1. **The case of two starts (G1) waits for the second daemon's `listening on` line before it counts the lines** (#441's comment of 2026-11-30, #563). The wait is bounded and fails naming the line it waited for. The product's order stays (`frame/plan.md` A1). The class is every read of `daemon.log` in a case for a line the daemon writes after `daemon.json`, listed by G2 and G3: this case alone.
2. **A case of `daemon-restart.test.ts` holds that a daemon signalled as its `daemon.json` lands writes its stop line and exits 0** (#441, the reading of 2026-11-29 on the issue: "The case belongs to this issue"). The daemon is started with a preload that sends it SIGTERM as it renames `daemon.json` into place, as G4 ran it. The preload stands in a file of its own, `apps/desktop/test/fixtures/signal-at-discovery.cjs`. The case is shown red with the two `process.on` lines moved back after `writeDiscovery`.
3. **#448's cause is measured** (`frame/questions.md` Q1). Each of the three files of G8 runs with its temporary folder in a folder of the worktree that Spotlight indexes, and in a sibling folder whose name ends in `.noindex`, which Spotlight skips. The runs alternate, three of each for each file, at the same load. The phase confirms with `mdfind` which of the two folders Spotlight indexed, and records each file's time, the CPU of `mds`, `mds_stores` and `fseventsd`, and the 1-minute load. Indexing is shown as the cause of a file's time where every run in the indexed folder is slower than every run in the `.noindex` folder. Both folders are removed after the runs.
4. **For each file of G8 whose time Q1 shows indexing lengthens**, its case does not change. Where Q1 shows it for at least one file, the rule of `## Rule changes` stands.
5. **For each file of G8 whose time Q1 does not show indexing lengthens**, its case of G8 takes a bound set from what it waits for, with a comment that names what that is. Where Q1 shows it for no file, the orchestrator sends the framer a decision to take the rule of `## Rule changes` out.
6. **The closing lines of H1**, for the orchestrator's `pr.md`. #443 and #444 need no change of code (G7), and their counts stand in G6.

Out, each with why:

- **What starves the built app's main process under load**: #451's, in the milestone `hardening` (G7). #496 of this release changes what a start in the background holds against the system's suspension, which is the reading #451 starts from.
- **The daemon logging `listening on` before it writes `daemon.json`**: rejected in `frame/plan.md` A1.
- **The suite's launcher giving every run a temporary folder that Spotlight skips**: rejected in `frame/plan.md` A6, and named in *What the daemon could do beyond the issue*.
- **Runs of the changed case of *Scope* item 1 on the runner**: #441's items read "the case" as its stop-line case (H1). The changed case's runs under load are phase 1's, as #563 asks.
- **An older build**: the work changes cases, a fixture and a policy sentence. No message, stored format or path of the app changes.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 The second line comes late | Given two daemons started on one run folder, when the second's `daemon.json` names it before its `listening on` line is in the log, then the case waits and passes once the log holds two such lines. Where the second line never comes within the bound, the case fails and names the line. | The case of *Scope* item 1. Against the read at `92536634`, a run of the file with a preload that holds the daemon's `listening on` write for some hundreds of milliseconds fails the case, and the new case passes under the same preload; the preload is a probe and is not committed. The file passes beside a load the phase starts and stops. |
| S2 A signal as `daemon.json` lands | Given the built daemon with the preload of *Scope* item 2, when it sends itself SIGTERM as it renames `daemon.json`, then it exits with code 0 and its log holds one stop line naming SIGTERM. With the handlers set after `writeDiscovery`, the daemon is ended by the signal and the log holds no stop line. | The case of *Scope* item 2, shown red against the old order. |
| S3 #448's cause | Given the three files of G8, when each runs three times with its temporary folder where Spotlight indexes and three times where it does not, then the phase record holds every time, the CPU of the indexing processes and the load, and Q1's answer. | The phase record, and Q1's `Status` cell. |
| S4 A Mac that runs the suite | Given a reader of `docs/testing.md` setting up a Mac to run the suite, then the policy in force tells them to keep `/private/var/folders` out of Spotlight's index, where Q1 shows the cause. | The rule of `## Rule changes`, read at review. |
| S5 Each issue's items | Given each issue's *Done when*, then `pr.md` carries for it the line H1 gives and says how each item is read. | The inspector reads `pr.md` against H1 and the counts re-read at that time. |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The line `pr.md` carries for each issue, and the reading of each item.** **#441: `Closes #441`.** Item 1: the stop line's cause is #452's probe; the cause of the case of 2026-11-30 is G1. Item 2: "the case" is the stop-line case the issue's title and body name. Since #452 the daemon writes its stop line before it ends, and the case passed in 30 runner runs in a row (G5). The case of the comment waits for its line (*Scope* item 1). What this reading leaves standing: no count of runner runs of the case *Scope* item 1 changes; #563, which names that case, asks a run under the load that failed it, which phase 1 makes. **#563**: both items are met by *Scope* item 1 and phase 1's run under load. It stands in the milestone `hardening`; the orchestrator, who decides a release's issues, takes it into this release and writes `Closes #563`, or names it in `pr.md` as met and leaves it open. **#443: `Closes #443`.** Item 1: #452 (G7). Item 2: 32 broad gates in a row (G6). **#444: `Closes #444`.** Item 1: #452's probe (G7). Item 2: the cases wait for what `stop` leaves since #452, and passed 32 broad gates in a row (G6). The records name no machine; the reading takes them as the owner's Mac, where `docs/testing.md` *The budget* reads the gate's run. What it leaves standing: #451. **#448: `Closes #448`**, read by Q1's answer, file by file. Item 1: each case's cause by the phase's run where indexing is shown for its file (*Scope* item 4), and otherwise its bound set from what it waits for (*Scope* item 5). Item 2: where indexing is shown for a file, by the rule of `## Rule changes`, which is the policy in force from the merge and which the settle writes into `docs/testing.md`; where it is shown for none, the item's condition does not hold. **The counts are read again when `pr.md` is written**, with the commands of G5 and G6 carried to that day. A failure of one of these cases found after G5's and G6's reads, on its issue or, once #535 has merged, in a note above a run block of a `trail/gate.md`, breaks its run; that issue's line is then `Part of #N`, naming the count it waits on: ten runs of its kind in a row after that failure. | The orchestrator, which writes `pr.md`; the inspector; a reader of each issue after the merge |

## What the daemon could do beyond the issue

The daemon keeps every broad gate's run and the check results of each pull request, and it reads the machine's load.

- **Count a case's runs since its fix.** For an issue that waits on "ten runs in a row", the daemon could read the gates and the `check` runs at heads that hold the fix, and the failures named on the issue, and say when the count is met. This frame read those counts by hand (G5, G6). An issue to file.
- **Read whether Spotlight indexes the suite's temporary folder before a gate**, as `mdfind -onlyin` did for G9, and name it in the gate's line, as #496 names a closed lid. An issue to file, read beside #496.
- **Give each gate a temporary folder of its own whose name ends in `.noindex`.** Spotlight would skip it on any Mac, and every process left after the run would name that folder (#491's frame names the second use). A change of the gate's runner, outside these issues. An issue to file.
- **Note the CPU of `mds`, `mds_stores` and `fseventsd` beside the load when a gate fails**, so a failure under indexing is told from one under other work. An issue to file, read beside #535.

None is cheap and inside these issues' scope, which is cases and one sentence of policy.

## Rule changes

- add
  file: docs/testing.md
  section: The runs of a work item
  to: **A Mac that runs the suite keeps the system's temporary folders out of Spotlight's index, with `/private/var/folders` in Spotlight's privacy list.** Every case makes its folders under the system's temporary folder, and Spotlight reads each file a case writes there. On 2026-11-29 two cases of a broad gate timed out while `fseventsd` and `mds` took 169% and 64% of the CPU and the load rose to 80, and the next gate at the same commit, after the folder was put in the privacy list, passed (issue #448).
- add
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  to: **테스트 묶음을 돌리는 Mac은 시스템의 임시 폴더를 Spotlight 색인에서 빼고, `/private/var/folders`를 Spotlight의 개인 정보 보호 목록에 둡니다.** 케이스는 모두 시스템의 임시 폴더 아래에 폴더를 만들고, Spotlight는 케이스가 거기에 쓰는 파일을 하나하나 읽습니다. 2026-11-29에 전체 검사의 케이스 둘이 `fseventsd`와 `mds`가 CPU를 169%와 64% 쓰고 부하가 80까지 오른 동안 시간을 넘겼고, 그 폴더를 개인 정보 보호 목록에 넣은 뒤 같은 커밋에서 다시 돌린 전체 검사는 통과했습니다(이슈 #448).

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The one read of `daemon.log` right after the second daemon's `daemon.json` | `apps/desktop/test/daemon-restart.test.ts`, the case *holds no such line where the daemon starts on a run folder without a daemon.json, or on one whose daemon.json names a daemon that still answers* | A bounded wait for the second line, *Scope* item 1. |

The work adds a case and its preload, which hold #452's order of the handlers, which no case held. It adds a rule of `docs/testing.md` where Q1 shows the cause: the rule states a setting of the Mac, which no check reads, and takes the place of nothing, since no text of the policy says how a Mac that runs the suite is set. It adds no gate, check, hook or mark.

Framed 2026-12-01 by framer, before the build.
