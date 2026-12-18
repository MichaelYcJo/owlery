# Design: korean-input's case failed once beside other runs, and nothing kept its message (#1517)

## Grounding

The tree as read at `180d4abe6`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *The runs of a work item*, the rule opening **A run of the gate that fails in test files runs those files once more at once** | The gate's line names the files that failed and no case or message, and the gate's own record of a run's failures stands in a folder the gate removes at its end. *Scope* item 1 keeps that line and that record as they are, and adds the kept record beside them (G2). |
| `docs/testing.md` *The runs of a work item*, the rule opening **A phase that adds or changes a case of the layers `process`, `daemon`, `pty` and `app` runs its file slowed once** | *Scope* item 2 changes cases of an `app` file, so phase 1 runs `apps/desktop/test/korean-input.test.ts` slowed once (`plan.md` *Phases*). |
| `docs/testing.md` *Waits*, the rule opening **A case that Vitest ends at its limit names each call** | The suite already names what a cut case awaited. Item 1 keeps that message as Vitest gives it, and states no second form of it. |
| `CLAUDE.md` *Framing and research*, the rule opening **Each framer's spawn prompt asks it to name, before it frames a fix of a symptom, what produces that symptom** | G2 names what produces "nothing kept", and *Scope* item 1 changes it. G4 and G5 say that what failed the case was not shown, so no change of it is framed here (`plan.md` *Alternatives considered*). |
| `CLAUDE.md` *Work items across sessions and machines*, the rule opening **A run on the real path has a bound written before it starts** | Phase 1's run of the built-app layer for the issue's first *Done when* item states its bound, its stages and the limits outside the repository (`plan.md` *Phases*). |
| `scripts/file-sizes.mjs` | G8: the bound on a file's size under `apps/desktop/src` and `apps/desktop/test`. |
| `docs/roadmap.md` *Releases and the tracker*, the bullet opening **A pull request closes an issue only where it meets every item of the issue's *Done when*** | Where phase 1's runs do not fail korean-input, the issue's two *Done when* items wait on a run nobody has made. The pull request then carries `Part of #1517`, and #1517 stays open naming those items and the run they wait on (*Scope*, *Out*). |

**G1, the failure as recorded** (read). #1383's phase 1 record, `agentory/threads/1797483309-a-neutral-check-reads-as-passed/trail/phases/phase-1.md` at `b4f105bb0` (pull request #1421's merge), says that `OWLERY_BACKGROUND=1 pnpm run test:app` failed one case each of `test/archive-earlier-daemon.test.ts`, `test/korean-input.test.ts` and `test/machine-dialog.test.ts`, and that the three passed when run again together. It names neither the case nor its message. That run was made on a Mac of 12 cores: the gate lines of the same work item, on its branch `fix/1383-a-neutral-check-reads-as-passed` read on 2026-12-18, say "on 12 cores". The Mac this frame ran on has 10 (executed: `sysctl -n hw.ncpu`).

**G2, what keeps a run's failures today, and what produces "nothing kept"** (read). This is what produces the issue's second symptom, and it stands in the repository.
- The reporter `apps/desktop/scripts/test-failures.mjs` writes each failed file and the full names of its failed cases, and no message, and only where `OWLERY_TEST_FAILURES` names a file.
- Only the gate sets that variable (`scripts/gate-course.mjs`). It names a file in a folder of the gate's own, which the gate removes when it ends.
- The reporter `apps/desktop/scripts/case-times.mjs` writes each case's state, `failed` or `cut` among them, and no message, and only where `OWLERY_CASE_TIMES` names a file. The gate keeps that record in the folder `owlery-run-times` of the clone's shared git folder for a run of every test file alone (`scripts/gate-course.mjs`, its opening comment).
- The gate's line in `trail/gate.md` names failing files alone (the policy clause above).
- Vitest's own reporter prints each failure with its message to the run's output, and nothing else holds the message.

So a run of the launcher outside the gate, as a phase's `pnpm run test:app` is, keeps nothing past its output. A run of the gate keeps a case's name and state for a whole run alone, and no message. #1383's run was such a phase run (G1).

**G3, kept records stand on the machine that ran them** (executed). In this worktree `git rev-parse --git-common-dir` names the clone's `.git`, and `ls` of its `owlery-run-times` printed "No such file or directory". The eight kept whole runs that #1450's framer read stand on another machine's clone (G4). A record kept in the shared git folder is read on the machine that ran the run, and nowhere else.

**G4, the runs #1450's framer took** (read). `agentory/threads/1797573833-usage-panel-and-korean-input-failed-under-load/frame/design.md` at `7f82dac4f` (pull request #1530's merge), its G2 and G6. The file passed every run: 12 runs of 12 alone and slowed, 5 slowed beside `usage-panel.test.ts`, 2 whole runs of the built-app layer beside other sessions' runs, and every case of the file in the gate's eight kept whole runs of 2026-12-18. Those runs were on 12 cores at loads from 4.4 to 40.7.

**G5, this frame's runs of the built-app layer** (executed). In a `git clone --no-local` of this worktree at `180d4abe6`, made in the framer's scratch folder, with `pnpm install --frozen-lockfile` run there, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs --project app --all` ran in `apps/desktop` on 2026-12-18. Other sessions of this release worked on the machine at the same time. Two runs, one after the other, on 10 cores. The first took 2 min 45 s, between 1-minute loads of 6.17 and 10.86, and passed every file. The second took 3 min 58 s, between loads of 10.86 and 6.52. It failed one case of `test/pane-links.test.ts` ("shows a card under a link the pointer rests on, …", `expected false to be true` at its line 284) and one of `test/running-case.test.ts` (A21, its fixture's run exiting 1). This work reaches neither file. korean-input passed all its cases in both runs, and `archive-earlier-daemon.test.ts` and `machine-dialog.test.ts` passed too. So no run of this frame showed what failed the file either.

**G6, how each kind of failure of the file reads today** (read). `apps/desktop/test/korean-input.test.ts`'s `deliver` fails with the line, the bytes expected and the bytes received, each in hex, and with whether something outside the window ended a composition of the line. `apps/desktop/test/built-app.ts`'s `BuiltApp#evaluate` adds "the page loaded anew under the case" to a call that fails after the page loaded anew. An `expect` of the case reads no page and adds no such words. A page that loaded anew while a line's steps were replayed fails a call of the replay, with those words. A page that loaded anew after the last step and before `Received#next` of `apps/desktop/test/korean-pane.ts` returned fails `deliver` with the hex alone. So does a pane's textarea that lost the keyboard inside the window during the line, as when the window's own code moved the focus. Neither of the two cases that read `Typing#endedFromOutside` gives its `expect` a message, so either fails as "expected false to be true", or the reverse.

**G7, what loads the window's page anew** (read). `apps/desktop/src/renderer/renderer.ts`, where the page connects to the daemon, reloads the page one second after the daemon's socket closes. `apps/desktop/src/renderer/removal.ts` reloads it after a restart the person asked for. Issue #1315 traces failures where the page loaded anew under a case. Its comment of 2026-12-17 names `archive-earlier-daemon.test.ts` and `machine-dialog.test.ts` failing in #1383's run, the same run as G1. Whether the page loaded anew under korean-input's failed case was not shown, since no message was kept (G1).

**G8, the bounds of the files this work changes** (executed: `wc -l` at `180d4abe6`). `scripts/file-sizes.mjs` names a file under `apps/desktop/src` or `apps/desktop/test` past 800 lines, and refuses one past 1000 that its list of exceptions does not name. `apps/desktop/test/built-app.ts` has 801 lines, `apps/desktop/test/korean-pane.ts` 526 and `apps/desktop/test/korean-input.test.ts` 226. `apps/desktop/scripts/` is no folder of that bound.

**G9, the launchers a case starts** (read, and executed: `grep -ln test-in-electron apps/desktop/test/*.ts`). Cases of `test/test-failures.test.ts`, `test/suite-turn.test.ts`, `test/launcher-list.test.ts` and the other files that command prints start the launcher inside a run of the suite. The launcher gives vitest the mark of a held turn, `TURN_HELD` of `apps/desktop/scripts/suite-turn.mjs`, so each launcher a case starts runs with that mark. Each reporter takes its own variable out of the environment before vitest builds its workers' environment, so a launcher a case starts writes nothing to the outer run's record. `apps/desktop/vitest.config.mts` names the reporters, and a run given `--reporter` on its command line replaces them.

**G10, the version file** (read). `apps/desktop/package.json` holds `"version": "0.10.3"` at `180d4abe6`. #1518 (`76940a4fa`, held by `origin/main`) moved it from 0.10.2, and moved the name and the two `--branch` lines of the step of `.github/workflows/owlery-inspection.yml` that clones the check to the release's tag or branch, as #1331, #1398, #1421 and #1492 did. The file is a path of the `test:app` entry of `Check inputs` in `agentory/config.json`.

**G11, the policy root's index** (executed: `ls docs`; and read). `docs/README.md` does not stand. Each `file:` of `## Rule changes` is the document of the subject and its Korean edition, `docs/testing.md` and `docs/testing.ko.md`. `scripts/documents-check.mjs` has each document under `docs/` hold a Korean twin with as many lines that open with `#` and as many that open with `|`, and the two operations add a paragraph each, with neither.

## Scope

In:

1. **A run of the launcher that fails keeps its failures with their messages** (S1 to S9). The reporter `apps/desktop/scripts/test-failures.mjs` records each failed case's messages beside its name, and each error outside a case. A run of the launcher `apps/desktop/scripts/test-in-electron.mjs` hands the reporter a kept file in the clone's shared git folder, as H1 states. Where the record is kept, what it is named and when an old one goes is a subject of its own: the module `apps/desktop/scripts/kept-failures.mjs`, whose cases stand in `apps/desktop/test/kept-failures.test.ts`, the file the check line of `## Rule changes` names. The gate's own record and its line stay as they are (G2), and the gate's runs, which go through the launcher, are kept as every run is.
2. **korean-input's failures say whether the page loaded anew, and whether the pane's textarea lost the keyboard** (S10). `deliver` and the two cases that read `Typing#endedFromOutside` add both facts to their failure. That tells a failure of #1315's kind (G7) from one of the file's own (G6).
3. **The rule of `## Rule changes`**, written into `docs/testing.md` and `docs/testing.ko.md`.
4. **A bounded measurement of the file beside the suite's other runs**, read through item 1's records, for the issue's first *Done when* item (S11; `plan.md` *Phases*, phase 1).

Items 1 and 3 merge on their own, and so does item 2. Each is too small to cost a pull request of its own, so one phase holds them (`plan.md` *Alternatives considered*).

Out:

- **What failed korean-input's case, and its fix.** No run of G4 and G5 failed the file, so no producer can be named and no change framed (`frame/questions.md` Q1). Where item 4's runs fail the file, the orchestrator sends the kept failure to a fold, and the fold frames the change of what produced it. Where they do not, the pull request leaves the issue's two *Done when* items unmet. It then merges with items 1 to 3 and the version move, and `pr.md` carries `Part of #1517`. #1517 stays open, naming the item and the run it waits on: a later run whose kept record names the failing case. That is the policy clause on closing an issue in *Grounding*. Where #1517 then stands in the tracker is the orchestrator's to decide.
- **What loads the window's page anew under a case.** That is #1315's (`plan.md` *Overlap with the release*).
- **The gate's line naming cases and messages.** `scripts/gate-course.mjs` reads the line back as the gate's last run, and the inspector reads it. Item 1 keeps every gate run's failures already, so the line need not carry them.
- **The hosted runner's runs.** A job of `check` keeps vitest's output in its log on GitHub, and `docs/testing.md` *`check` on GitHub* keeps each case's times as an artifact. The kept folder is for the runs on a Mac.
- **A record of a run on another machine.** H1's record stands on the machine that ran it (G3). The rule of item 3 has a record of a failing run quote the case and the message, and that quote is what crosses machines.
- **The daemon keeping the output of the runs it starts.** That is #1241's.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A failed case is kept | Given a run of the launcher in a git clone, when a case fails, then a record stands in the folder H1 names after the run, holding the case's file, its full name and the message of each of its errors, and the run prints one line naming the record's path. The run's exit code is what it would be without the record. | A case of the reporter's or the module's test that starts the launcher over a tree of its own in a git repository and reads the record |
| S2 A run that passed keeps nothing | Given a run in which every case passed and no error stood outside a case, then no record is written and no line is printed. | The same group |
| S3 An error outside a case | Given a test file that fails at its collection or in a hook, then its entry holds that error's message under `errors`, and `cases` holds each case that failed. Given an unhandled error, its message stands under `unhandled`. | The same group |
| S4 A launcher a case starts | Given a launcher started inside a run of the suite, with the mark of a held turn (G9), then it keeps no record, and the outer run's record holds none of its cases. | A case that starts the launcher with that mark |
| S5 Two runs at once | Given two runs of the launcher that end at the same time in one clone, from one worktree or two, then each keeps its own record, and neither record holds the other's cases. | A case of the module's names, or a read of the name H1 states, which holds the launcher's process id |
| S6 The folder cannot be kept | Given a run outside a git repository, or a shared git folder in which the folder cannot be made or the record cannot be written, then the run prints one line that says no record was kept and why. Its exit code is its own. | A case of the module's |
| S7 An old record goes | Given a record in the folder written more than 14 days before a run's record is written, then that run removes it. A record it cannot remove stays, and the run goes on. | A case of the module's |
| S8 A run with no reporter's end | Given a run a signal ended, or a run given `--reporter`, then no record is kept, as `case-times.mjs` keeps none for the same run (G9). | Read by review; this states what no reporter's end gives |
| S9 The gate reads its record as before | Given a gate run whose first run fails, then the gate runs the failed files once more and writes its line as `docs/testing.md` states, reading its own record (G2). | `apps/desktop/test/gate-reruns.test.ts` and `apps/desktop/test/test-failures.test.ts` as they stand, passing |
| S10 korean-input names the page and the keyboard | Given a case of `korean-input.test.ts` that types a line and fails, then its message says whether the page loaded anew under the case since the app's start, and how many times the pane's textarea lost the keyboard inside the window during the line. The message still holds what G6 says it holds today. | A case that holds the words, and the file's run slowed once |
| S11 The file beside the suite's other runs | Given runs of the built-app layer beside the machine's other work, within the bound `plan.md` *Phases* gives phase 1, then each run's kept record, or its pass, is in the phase record. Where korean-input failed, the record quotes the case's full name and its message. | Phase 1's runs on the real path |

## User flow

The work changes no flow a user of the app follows: it changes how the suite's runs keep their failures, and the messages of one test file.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The kept record of a run's failures.** Where a run of the launcher ends with a failed file, a failed case or an unhandled error, its record is written whole, once, to `<shared git folder>/owlery-run-failures/<start>-<pid>.json`. `<shared git folder>` is what `git rev-parse --git-common-dir` prints in the folder the launcher was started from, made absolute. `<start>` is the run's start in milliseconds since the epoch, and `<pid>` the launcher's process id. The record is JSON: `{"started": "<ISO 8601 time of the start>", "head": "<the commit HEAD names, or null>", "words": ["<each of the launcher's words>"], "reason": "<failed or interrupted>", "unhandled": ["<message>"], "files": [{"file": "<test file's path from the repository's top>", "errors": ["<message of each error outside a case>"], "cases": [{"name": "<full name>", "errors": ["<message>"]}]}]}`, with `files` sorted by path. `reason` is Vitest's reason for the run's end, the word `failed` or `interrupted`. A message is the error's message as Vitest gives it, whole. At each write, each record of the folder written more than 14 days earlier is removed. No launcher that runs with the mark of a held turn writes one. | A later framer, crafter, proofer or inspector on the same machine, and the person, who read a failure the run's output no longer holds. The line S1 prints names the path. |
| H2 | **The rule a record of a failing run follows** (`## Rule changes`): a record that says a run failed quotes, for each failed case, its file, its full name and the first line of its message, read from the run's output or from its H1 record. | The crafter, the orchestrator and the inspector, at each record that names a failed run, and review. |

## Rule changes

- add
  file: docs/testing.md
  section: The runs of a work item
  to: **Every run of the launcher that fails keeps its failures with their messages, and a record that says a run failed quotes, for each failed case, its file, its full name and the first line of its message.** The reporter `apps/desktop/scripts/test-failures.mjs` writes the record of each such run to the folder `owlery-run-failures` of the clone's shared git folder, which `git rev-parse --git-common-dir` names, and the run prints one line naming the record. The folder and its records are `apps/desktop/scripts/kept-failures.mjs`'s, which removes a record 14 days after it was written. A run that passed keeps nothing, and so does a launcher a case of the suite starts. A record stands on the machine that ran the run, so a record of the work item that says a run failed quotes the case and the message, read from the run's output or from that record, and a reader on another machine reads the quote. On 2026-12-17 a phase of #1383 ran the built-app files, and `apps/desktop/test/korean-input.test.ts` failed one case. Its record named the file alone, and no run kept which case failed or what it received, so the failure could not be traced (issue #1517).
    check: apps/desktop/test/test-failures.test.ts apps/desktop/test/kept-failures.test.ts
- add
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  to: **실행기의 실행이 실패하면 그 실패를 메시지와 함께 남기고, 실행이 실패했다고 적는 기록은 실패한 테스트마다 그 파일, 전체 이름, 메시지의 첫 줄을 인용합니다.** 리포터 `apps/desktop/scripts/test-failures.mjs`는 그런 실행마다 그 기록을 클론의 공유 git 폴더, 곧 `git rev-parse --git-common-dir`가 가리키는 폴더 안의 `owlery-run-failures`에 쓰고, 실행은 그 기록을 가리키는 한 줄을 찍습니다. 그 폴더와 기록은 `apps/desktop/scripts/kept-failures.mjs`가 맡고, 기록은 쓴 지 14일이 지나면 지웁니다. 통과한 실행은 아무것도 남기지 않고, 테스트 묶음의 테스트가 띄운 실행기도 남기지 않습니다. 기록은 그 실행을 돌린 컴퓨터에만 있으므로, 실행이 실패했다고 적는 작업의 기록은 실행의 출력이나 그 기록에서 읽은 테스트와 메시지를 인용하고, 다른 컴퓨터에서 읽는 쪽은 그 인용을 읽습니다. 2026-12-17에 #1383의 단계가 빌드한 앱 파일을 돌렸을 때 `apps/desktop/test/korean-input.test.ts`의 테스트 하나가 실패했습니다. 그 기록은 파일 이름만 적었고, 어떤 테스트가 실패했는지도 무엇을 받았는지도 남긴 실행이 없어서 그 실패를 추적하지 못했습니다(이슈 #1517).
    check: apps/desktop/test/test-failures.test.ts apps/desktop/test/kept-failures.test.ts

## Removes

- nothing
  why: The work adds a kept record and the words of a few messages. It takes no code, case, rule or record out of the tree. The gate's own record and its line stay, since the gate reads them whether or not a record can be kept (`plan.md` *Alternatives considered*). The work adds no gate, check, hook or CI step, so no mechanism owes what it takes out in return.

## What the daemon could do beyond the issue

The daemon outlives every run on the machine, and it starts the role sessions that run the suite.

- **Read the kept records across a release.** A file that fails once in a run and passes in the next is read today by one work item at a time. The daemon could read H1's folder and name each file and case that failed in more than one work item's runs, with the messages side by side. #1517 and #1450 met the same file a day apart, and each frame read the runs alone. This is a feature beyond the issue: a proposal for `backlog: ideas`.
- **Keep the output of the runs it starts beside the work item's records.** That is #1241's, which the orchestrator extends with the suite's runs rather than filing again.
- **Carry a quote across machines.** A record kept on one Mac (G3) is what a session on the other Mac cannot read. The daemon could send a run's kept failures to the work item's records as they are written, so the quote of H2 is no longer left to the agent that ran the run. This belongs with #1241.

Framed 2026-12-18 by framer, before the build.
