# Design: a broad gate's record does not say which test files its run skipped (#1140)

## Grounding

The tree as read at `2d8919fa9`, whose base is the release branch `origin/release/v0.11.0`, read at `3bf67c6cd` on 2026-12-19.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *The runs of a work item* | The paragraphs on the broad gate state what `node scripts/gate.mjs` runs, the line it writes for each run and where the line goes (the file `OWLERY_GATE_NOTES` names, otherwise the work item's `trail/gate.md`). The new line goes the same way (*Scope* item 3), and the rule of the line and of a *Not verified* row that cites it is written there (`## Rule changes`). |
| `docs/testing.md` *The runs of a work item*, the rule opening **A record that says a test file reads none of a change** | A record that states which test files a change reaches cites what a command printed, and claims no reach of its own. The rule of `## Rule changes` holds a skipped file's row to the same: it cites the gate's line and claims no reach (*Scope* item 4). |
| `docs/aicd.md` *A work item's directory*, whose table gives `trail/gate.md` as the record of each passing run of the broad gate | The record the issue names is the one this work writes into; no new record is added. |
| `CLAUDE.md` *Framing and research*, the rule on a defect a run shows in the method | The issue keeps the lesson in Owlery for its daemon. Its third *Done when* item is met through the daemon's own run of the same command (*Scope* item 3, H1). |

**Who writes the line the issue asks for** (read). The plugin's `agentic gate` runs the repository's `Broad gate` command, `node scripts/gate.mjs` (`agentory/config.json`), and then appends to `trail/gate.md` one `aicd` run block, with lines below it for a file it read as failing in one run of two (the plugin's `skills/verify/scripts/gate_file.py`, its module docstring). It writes no line about test files skipped. The prose line `The gate at <head> ran …` above the block is written by the repository's own `scripts/gate-course.mjs` through `scripts/gate-record.mjs`, into the file `OWLERY_GATE_NOTES` names or into the work item's `trail/gate.md` (both files' header comments). So the party that writes the line the issue asks for is this repository's gate script, and nothing in the plugin changes.

**What produces the symptom** (read, and executed where marked). The issue asks to change this producer, so the frame changes it.
- The reporter `apps/desktop/scripts/test-failures.mjs` writes to the file `OWLERY_TEST_FAILURES` names the run's reason, its count of unhandled errors, and the files whose module state is `failed`. It names no skipped file (its header comment, and its filter on `state() === "failed"`).
- `scripts/gate-course.mjs` reads that record only after a run that failed. After a run that passed it reads nothing of the run but its exit code.
- Vitest's default reporter prints each skipped file as a line on the run's output, as `↓ t/a.test.ts (2 tests | 2 skipped)`. The gate starts the suite with that output inherited (`stdio: "inherit"`) and keeps none of it (executed: the probe below printed that line).

**Vitest marks a file whose every case was skipped as a skipped module** (executed). Command: in `<scratch>/probe`, a scratch folder of the framer's, with `vitest@4.1.12` installed by `pnpm add --ignore-workspace vitest@4.1.12`, run `./node_modules/.bin/vitest run t --reporter=default --reporter=./test_tmp_reporter.mjs`. The probe reporter printed each module's `state()` and its cases' states at `onTestRunEnd`. Results:
- a file whose one `describe.skipIf(!RUN)` held two cases, with the variable unset, gave `module=skipped`;
- a file whose `describe.runIf(false)` held two cases, one also `it.skipIf(true)`, gave `module=skipped`;
- a file with one group that ran and one group `runIf(false)` gave `module=passed` with one case `skipped`;
- the first file with its variable set to `1` gave `module=passed`.
Version 4.1.12 is the one `apps/desktop/package.json` pins (read).

**The files skipped whole are more than the issue lists** (read). The guards at `2d8919fa9`:
- `test/launch.test.ts`, `test/memory.test.ts`, `test/pane-session.test.ts`, `test/pane-memory.test.ts`, `test/pane-first-start.test.ts` and `test/screenshots.test.ts` hold one group behind a constant read from one variable;
- `test/role-session.test.ts` holds its group behind six constants read from two variables;
- `test/editor-measurement.test.ts` and `test/editor-typed.test.ts` hold their one group behind a function of the environment, `measuring(process.env)` and `typedRunning(process.env)`, whose text names no variable.
So a whole run skips at least the issue's seven files and these two. Each set of such files is a fact of its run, which the record reads from the run (*Scope* item 1), and which no list in the tree is kept to match.

**The scripts of `apps/desktop/package.json` name the variable of each such file** (read). Each script that runs one of them is one command, or commands joined by `&&`, of the form `<NAME>=<value> node scripts/test-in-electron.mjs test/<file> [--reporter=default]`. Examples: `measure:editors` sets `OWLERY_MEASURE_EDITORS=1`, `role:refusal:framer` sets `OWLERY_ROLE_REFUSAL=framer`. `korean:typed` joins two commands by `&&`. The scripts `test`, `test:unit` and `test:app` name no file and pass `--all`.

**The next gate does not read a line that does not open `The gate at`** (read). `scripts/gate-record.mjs` reads a line of the gate's own only where the whole line matches its one form, which opens `The gate at <12 hex>`. A line that opens otherwise is no line of the gate's, so the next gate's last run and the files it runs again stand as before.

**The daemon writes what the gate's command left in its notes file above the run block** (read). `apps/desktop/src/daemon/daemon-gate.ts` starts the `Broad gate` command with `OWLERY_GATE_NOTES` naming a fresh file. `apps/desktop/src/daemon/inspection-records.ts` places the file's text above the run block of a run that passed. Before that, its record reader refuses a fence that opens like a block, an unclosed fence, a line opening an HTML comment, and an uncertain fence line. A prose line with code spans in it is none of these, as the run line, which holds paths in backticks, already shows in each record.

**The job `changes` of `.github/workflows/check.yml` runs `node scripts/gate.mjs --decide` with no install** (read). Its steps are checkout, `setup-node` and the command. So a module `scripts/gate.mjs` loads at its start imports only Node's own modules, as `scripts/gate-course.mjs` already loads the listing of test files only where it is asked for.

**The size bound holds no file this work grows** (read, and executed for the counts). `scripts/file-sizes.mjs` bounds the files under `apps/desktop/src` and `apps/desktop/test`, with a guide of 800 lines and a limit of 1000. Of the files the build grows, `scripts/` stands outside them. `wc -l` at `2d8919fa9` gave `apps/desktop/test/gate-course.test.ts` 292 lines and `apps/desktop/test/test-failures-record.test.ts` 174.

**No other place of the policy root states the gate's line** (executed). `git grep -n -E "one line (for|of) each (run|of its runs)|One line stands for each run|gives one line|writes one line for each run|실행마다 한 줄" -- . ':!agentory/threads'` printed:
- `docs/testing.md` and `docs/testing.ko.md` *The runs of a work item*, which `## Rule changes` changes;
- the header comments of `scripts/gate-course.mjs`, `scripts/gate-record.mjs` and `scripts/gate.mjs`, which *Scope* item 5 names;
- `apps/desktop/src/daemon/heavy-runs.ts`, which is about another record, `heavy-runs.jsonl`, and holds as it stands.
The search is a sample, and `frame/plan.md` *Alternatives considered* leaves each further place to the build.

**The repository holds no `agentory/follow-up.md` and no `docs/README.md`** (read, by listing the folders). No follow-up item enters the scope. With no index, each `file:` of `## Rule changes` is the policy document itself, and its `.ko.md` edition, `docs/testing.ko.md`, takes the same operations in Korean.

## Scope

In:

1. **The reporter names the files the run skipped whole.** `apps/desktop/scripts/test-failures.mjs` adds to the record it writes for the gate each test file whose every case vitest skipped, in the field H2 states, in every record it writes. Its header comment states the field.
2. **A module of its own composes the line of the skipped files.** `scripts/gate-skipped.mjs` answers for one subject: from the list of H2 and the scripts of `apps/desktop/package.json`, it gives the line of H1. It imports only Node's own modules at its load (*Grounding*, the job `changes`).
3. **The gate writes the line below the line of each run of test files.** `scripts/gate-course.mjs` writes the line of H1 right below the line of each run that ran one test file or more, the second run of the files that failed among them. It goes where the run's own line goes: to the file `OWLERY_GATE_NOTES` names, otherwise to the work item's `trail/gate.md`, otherwise printed only. The gate reads the reporter's record after a run that passed too. The results are rows A1 to A10.
4. **The policy states the line and how a *Not verified* row cites it.** `docs/testing.md` and `docs/testing.ko.md` *The runs of a work item* take the operations of `## Rule changes`, which the build writes into both in its own pull request.
5. **The texts that state the gate's record say the new line.** The header comments of `scripts/gate.mjs`, `scripts/gate-course.mjs` and `scripts/gate-record.mjs` say that a run of test files gives its line and below it the line of H1.

Out:

- **The plugin's `agentic gate` and its run block.** It runs the repository's command and appends its block below what the command wrote. The command writes the new line, so nothing of AgenticSeal's changes, and no AgenticSeal issue is owed.
- **The guards of the skipped test files, and which files a run skips.** The line reports a run; it changes no file's guard.
- **Running a skipped file, or judging what it reaches.** A skipped file runs only under its script, and the line says that what it reaches stays unrun (H1). Naming the skipped files that read a change is no part of the line (`frame/plan.md` *Alternatives considered*).
- **The daemon's code.** The daemon gives `OWLERY_GATE_NOTES` to the same command, and places what the command left above its run block (*Grounding*), so it writes the line with no change of its own (A7).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1 A first gate runs every file | Given a work item's first broad gate, when every test file runs, then below the run's line the record holds the line of H1. That line names each file vitest skipped whole, with each script of `apps/desktop/package.json` that runs it and the variables that script sets. `apps/desktop/test/launch.test.ts` is named with `measure:launch` and `OWLERY_MEASURE_LAUNCH=1`, and `apps/desktop/test/role-session.test.ts` with each `role:` script. | the orchestrator's first broad gate of this work item, read in its `trail/gate.md` (`frame/plan.md` *Phases* row 1); a case of the gate over a stand-in suite whose record names skipped files |
| A2 A run skips nothing | Given a run of test files whose record names no skipped file, then below its line the record holds `The run at <head> skipped no test file whole.` | a case of the gate |
| A3 A run fails, and its files run again | Given a first run that failed in test files and a second run of those files, then each of the two run lines has its own line of H1 right below it, read from that run's own record. The second run, the gate's exit code and the files the next gate runs again are what they were before this work. | a case of the gate |
| A4 The record names no skipped files | Given a run that passed whose record is absent, does not parse, or holds no `skipped` list, as a record of an older reporter would, then below its line the record holds the line of H1 that says the run left no record of its skipped files, and the gate passes as before. A failed run whose record has no `skipped` list is read for its failures as before. | a case of the gate |
| A5 A skipped file no script runs | Given a skipped file that no script of `apps/desktop/package.json` names, then the line names it as run by no script of that file. Given an `apps/desktop/package.json` that cannot be read or parsed, then the line still names each skipped file and says that no script could be read, and the gate's exit code is unchanged. | a case of `scripts/gate-skipped.mjs` |
| A6 The next gate reads its last run | Given a record that holds a run line and the line of H1 below it, when the next gate reads the record, then its last run and the files it runs again are those of the run line alone. | a case of the gate |
| A7 The daemon runs the gate | Given the daemon's chain runs the `Broad gate` command with `OWLERY_GATE_NOTES`, when the run passes, then the `trail/gate.md` the chain writes holds the line of H1, below the run's line and above the chain's run block, and its reader refuses no line. | a case of the daemon's chain with the suite's `pnpm` a stand-in (`frame/plan.md` *Phases* row 1) |
| A8 The line cannot be written | Given the record or the notes file cannot take the line of H1, then the gate says so in one line and fails with 1, as for the run's own line. | a case of the gate |
| A9 No line for a run with no files | Given a gate whose typecheck fails, whose run fails with no file placed, or that runs no test file, then it writes no line of H1. A signal that ends the gate ends it as before. | a case of the gate |
| A10 Two gates at once | Given two gates in two worktrees at one time, then each reads its own record of the run from the gate's own temporary folder and writes into its own work item's record. | read from `scripts/gate-course.mjs`: the record's file stands in a folder each gate makes for itself, and this work adds no shared file |
| A11 The `--decide` job | Given the job `changes` of `.github/workflows/check.yml`, with nothing installed, then `node scripts/gate.mjs --decide --base <ref>` prints its word as before. | `apps/desktop/test/repository-gate.test.ts` as it stands, and the job on this work item's pull request |
| A12 A row cites the line | Given a row of `gaps.md` *Not verified* that the broad gate answers and that names a file the gate skipped, then the row cites the line of H1 as it stands. It says of that file's reach only that it stayed unrun. | the orchestrator's close of this work item's row of the broad gate, read by the inspector |

## User flow

The work changes no flow a user follows: it adds a line to a record that the run's parties read.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The line of the files a run skipped whole.** It stands on its own line, right below the line `The gate at <head> ran …` of the same run, and is written wherever that line is written. `<head>` is the same first 12 characters of HEAD's commit as the run's own line. Its three forms: (a) where the run's record names one skipped file or more, `` The run at <head> skipped <count> whole, so what each reaches stays unrun by this run: <file>; <file>. `` where `<count>` is `1 test file` or `<n> test files`. Each `<file>` is `` `<path>`, run by <scripts> ``, `<path>` from the repository's top, in the order of the paths. `<scripts>` is each script of `apps/desktop/package.json` that runs the file, in the order the file gives them, separated by a comma and a space, each `` `<script>` with `<NAME>=<value>` ``, with ` and ` between two assignments, or `` `<script>` with no variable ``; where no script runs the file, `<scripts>` is `` no script of `apps/desktop/package.json` ``. A script runs the file where one of its commands, its text cut at each `&&`, names the file's path from `apps/desktop` as a word after `scripts/test-in-electron.mjs`. Its assignments are the words of that command before its first word that holds no `=`, as written. (b) where the record names none, `The run at <head> skipped no test file whole.` (c) where the record names no list it can read, `The run at <head> left no record of the files it skipped whole: <why>.` The words of `<why>`, and of the sentence that says `apps/desktop/package.json` could not be read (A5), are the build's (`frame/plan.md` *Alternatives considered*). The line opens with no `The gate at`, no fence and no comment. | the orchestrator, which cites it in a *Not verified* row; the inspector; a person reading the record; the daemon's record reader, which reads it among the notes; the next gate, which reads it as no line of its own |
| H2 | **The skipped files of the reporter's record for the gate.** The JSON object the reporter writes to the file `OWLERY_TEST_FAILURES` names gains the key `"skipped"`: an array of each test file whose module vitest's reporter API gives the state `skipped`, as its path from the repository's top, sorted by path, and `[]` where none. It stands in every record the reporter writes, whatever `reason` reads. The keys `reason`, `unhandled` and `files` stay as they are. | `scripts/gate-course.mjs`, through `scripts/gate-skipped.mjs` |

## Rule changes

- change
  file: docs/testing.md
  section: The runs of a work item
  from: and the gate writes one line for each run into the work item's record, passed or failed.
  to: and the gate writes one line for each run into the work item's record, passed or failed, with the line of the test files the run skipped whole below the line of each run of test files.
- add
  file: docs/testing.md
  section: The runs of a work item
  to: **Below the line of each run of test files, the broad gate writes the line of the test files that run skipped whole, each with the scripts of `apps/desktop/package.json` that run it, and a *Not verified* row the gate answers cites that line for a skipped file and says of its reach only that it stayed unrun.** The reporter `apps/desktop/scripts/test-failures.mjs` names in its record, beside the files that failed, each file whose every case vitest skipped. The gate names for each such file each script of `apps/desktop/package.json` whose command names it, with the variables that command sets, since a file's guard can hide its variable behind a function or join several. The line reads `The run at <head> skipped <count> whole, so what each reaches stays unrun by this run:` followed by each file and its scripts, or `The run at <head> skipped no test file whole.`, as `scripts/gate-skipped.mjs` writes it. A run whose record does not read gives a line that says so. The line changes no exit code of the gate, and the next gate does not read it as a run. A skipped file runs only under its script, so a gate that passes says nothing of what that file reaches, whatever the file's text names. In release 0.6.0 the closing rows of #1050, #1051, #1053, #1055 and #1056 restated the skipped files by hand, and the inspection withheld on them five times. The rows said every built-app file passed where five were skipped, named five skipped files where the run skipped seven, and said a skipped file reached none of the change where it reached the change through a work item it holds open (issue #1140).
    check: apps/desktop/test/gate-course.test.ts apps/desktop/test/test-failures-record.test.ts
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: 전체 검사는 통과했든 실패했든 실행마다 한 줄을 작업의 기록에 남깁니다.
  to: 전체 검사는 통과했든 실패했든 실행마다 한 줄을 작업의 기록에 남기고, 테스트 파일을 돌린 실행이면 그 줄 아래에 그 실행이 통째로 건너뛴 테스트 파일의 줄을 남깁니다.
- add
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  to: **전체 검사는 테스트 파일을 돌린 실행마다 그 실행의 줄 아래에, 그 실행이 통째로 건너뛴 테스트 파일과 각 파일을 돌리는 `apps/desktop/package.json`의 스크립트를 적은 줄을 남깁니다. 전체 검사가 답하는 *Not verified* 행은 건너뛴 파일에 대해 그 줄을 인용하고, 그 파일이 닿는 곳에 대해서는 돌지 않았다는 말만 합니다.** 리포터 `apps/desktop/scripts/test-failures.mjs`는 실패한 파일과 함께, vitest가 모든 테스트를 건너뛴 파일을 기록에 적습니다. 전체 검사는 그런 파일마다 그 파일을 짚는 `apps/desktop/package.json`의 스크립트를, 그 명령이 정하는 변수와 함께 적습니다. 파일의 가드는 변수를 함수 뒤에 숨기거나 여러 변수를 엮을 수 있기 때문입니다. 줄은 `scripts/gate-skipped.mjs`가 쓰는 대로 `The run at <head> skipped <count> whole, so what each reaches stays unrun by this run:` 뒤에 파일과 스크립트를 적거나, `The run at <head> skipped no test file whole.`로 씁니다. 기록을 읽지 못한 실행은 그렇게 말하는 줄을 남깁니다. 이 줄은 전체 검사의 종료 코드를 바꾸지 않고, 다음 전체 검사는 이 줄을 실행으로 읽지 않습니다. 건너뛴 파일은 제 스크립트로만 돌므로, 전체 검사가 통과해도 그 파일이 닿는 곳에 대해서는, 파일의 글이 무엇을 적든, 아무것도 말해 주지 않습니다. 릴리스 0.6.0에서 #1050, #1051, #1053, #1055, #1056의 닫는 행은 건너뛴 파일을 손으로 다시 적었고, 검수는 그 행 때문에 다섯 번 보류했습니다. 그 행들은 다섯 파일을 건너뛰었는데 빌드한 앱 파일이 모두 통과했다고 적었고, 일곱 파일을 건너뛰었는데 다섯만 적었고, 건너뛴 파일이 붙들고 있는 작업을 통해 변경에 닿는데도 변경에 닿지 않는다고 적었습니다(이슈 #1140).
    check: apps/desktop/test/gate-course.test.ts apps/desktop/test/test-failures-record.test.ts
- change
  file: docs/aicd.md
  section: The inspection and its check
  from: and a note naming a file whose cases' code the diff changed is a `withheld` reason.
  to: and a note naming a file whose cases' code the diff changed is a `withheld` reason. The line of the test files a run skipped whole, which opens `The run at`, is no note of a file the gate passed over and gives no `withheld` reason: the inspector reads it as the run's account of what it did not run, since a skipped file runs only under its script and every later gate skips it too (`docs/testing.md` *The runs of a work item*).
    check: apps/desktop/test/chain-prompts.test.ts apps/desktop/test/role-bundle-review.test.ts
- change
  file: docs/aicd.ko.md
  section: 검수와 그 검사
  from: diff가 바꾼 코드를 그 케이스가 다루는 파일을 밝힌 메모는 `withheld` 사유가 됩니다.
  to: diff가 바꾼 코드를 그 케이스가 다루는 파일을 밝힌 메모는 `withheld` 사유가 됩니다. 실행이 통째로 건너뛴 테스트 파일의 줄, 곧 `The run at`으로 시작하는 줄은 게이트가 넘어간 파일의 메모가 아니고 `withheld` 사유도 되지 않습니다. 검수자는 그 줄을 실행이 돌리지 않은 것을 스스로 밝힌 것으로 읽습니다. 건너뛴 파일은 제 스크립트로만 돌고, 그 뒤의 전체 검사도 모두 그 파일을 건너뛰기 때문입니다(`docs/testing.ko.md` *작업 하나가 거치는 실행*).
    check: apps/desktop/test/chain-prompts.test.ts apps/desktop/test/role-bundle-review.test.ts

## Removes

- nothing
  why: the work adds a field to the reporter's record, a line to the gate's record and the rule that states them; it takes no code, case or sentence out of the tree.

## What the daemon could do beyond the issue

- **Show the skipped files in the window.** The work item's view already draws the gate's line at its foot while the chain runs its checks (#768). It could list the files the last run skipped, with the script that runs each.
- **Say when each skipped file last ran under its script.** The daemon sees every heavy command and every run of the launcher on the machine. It could keep, for each file that is skipped by default, the commit and the date of its last run under its script, so a *Not verified* row cites that run beside the line.
- **Offer the run a skipped file owes.** Where the change since a skipped file's last run touches what the file reads, as the listing of test files reads it, the daemon could offer the person that file's script, and the variables it needs from them, such as `OWLERY_PANE_ACCOUNT`.

Framed 2026-12-19 by framer, before the build.
