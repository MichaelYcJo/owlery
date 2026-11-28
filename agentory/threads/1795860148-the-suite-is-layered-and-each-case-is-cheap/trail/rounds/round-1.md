# Review round 1: 1795860148-the-suite-is-layered-and-each-case-is-cheap

```iadd
target: c2c9d796 against release/v0.2.2
```

The target is `git diff origin/release/v0.2.2...c2c9d796`, 56 commits and 147 files, in the worktree of the branch at `c2c9d796`, which was clean before this record. No earlier round exists, so this round carries no coordinate and no verdict from one. Every fact below was opened at the target. `<scratch>` is the session's scratchpad folder, and this round's scratch folder is `<scratch>/1795860148-the-suite-is-layered-and-each-case-is-cheap/round-1`. Every run used `ELECTRON_OVERRIDE_DIST_PATH` naming the main checkout's Electron, as `/Users/x/Documents/GitHub/owlery/node_modules/.pnpm/electron@45.3.3/node_modules/electron/dist/Electron.app/Contents/MacOS`, with at most three files a command and one command at a time.

The frame was read first with its notices: phase 8 and whole run M4 moved to issue #377 (`frame/design.md:78`), and the notes *What phase N found* for phases 1, 2, 3, 5 and 7. The phases built are 1 to 4, 7, 5 and 6 (`git log --oneline origin/release/v0.2.2..c2c9d796`).

## Findings

### 1. The check line of the rule on a turn that ends on an API error no longer names the one file whose case reads the `StopFailure` hook

```iadd
severity: should
location: `docs/architecture.md:48`, `docs/architecture.ko.md:48`
evidence: executed `git grep -n "StopFailure" -- apps/desktop/test/daemon.test.ts apps/desktop/test/agent-events.test.ts apps/desktop/test/daemon-inbox.test.ts` and `git grep -l agentEventFor -- apps/desktop/test`; read `apps/desktop/test/daemon.test.ts:294-306`, `docs/architecture.md:47-48`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/trail/phases/phase-6.md:23`
```

Why it matters: a `check:` line tells the next session which files hold the cases of its rule, and *Scope* item 14 asks that a line pointed at the split files name "each file that holds a case of its rule". A change to how the daemon maps the `StopFailure` hook would be checked against the files this line names, and the one case of that mapping is not among them.

Claimed: `trail/phases/phase-6.md:23` says "A line names, in place of the old name, each split file whose cases hold the rule", and its table gives `docs/architecture.md:48` as `daemon.test.ts` becoming `daemon-inbox.test.ts`. Found: the rule says Claude Code runs `StopFailure` "also for a subagent's turn ... the daemon reads only the session's own", and "The daemon reads the event as a turn that failed". `apps/desktop/test/daemon.test.ts:303-304`, in *agent events* "maps each Claude Code hook Owlery listens to, and drops any other", asserts that `agentEventFor("StopFailure")` is `turn-failed` and that a `StopFailure` whose input names an `agent_id` maps to nothing. `git grep -l agentEventFor -- apps/desktop/test` prints `daemon.test.ts` alone, so no other file holds that reading. `daemon.test.ts` still stands, and the old line named it.

The method was a sample: each of the 39 `check:` lines the diff changes, read with the rule's bold sentence above it (`round-1/checklines.txt`), against a search of the nine split files for the rule's own words (the hook's name, the message, the field). This line is the one the search found. The other 38 were not read case by case against every case of the nine files, and *Not judged* holds them. The Korean twin's line 48 is the same line and takes the same fix.

```text
check: apps/desktop/test/agent-state.test.ts apps/desktop/test/agent-events.test.ts apps/desktop/test/hooks.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/daemon-inbox.test.ts
```

The line above replaces line 48 of `docs/architecture.md` and line 48 of `docs/architecture.ko.md`, and the row `docs/architecture.md:48` of `trail/phases/phase-6.md` *The check lines* then names both files.

```iadd
verdict: fixed 0286261c
answer: The line at `docs/architecture.md:48` and its twin now names `daemon.test.ts` before `daemon-inbox.test.ts`, as the paste-ready fix gives it. The class is every `check:` line phase 6 judged, the 53 lines its table lists (the 39 the diff changes and the 14 it kept), which phase 6's `git grep -c -P '^\s*check: .*\b(chain|daemon)\.test\.ts' -- docs` at `9d7c6235` listed from what produced the defect; this pass read each against the cases of the nine files, by their bodies where a title did not settle it, and took a split file as holding a case of a rule where the case asserts a fact of the rule's paragraph as its outcome. Six more lines changed, each in both languages: `docs/architecture.md:124` gains `daemon.test.ts` (the account a pane, a headless session and a ledger entry name); `:149` loses `daemon-work-items.test.ts`, whose case lists the keys of `ready`, the protocol's rule, while no case of the four daemon files sends `refreshUsage`; `:259` gains `chain.test.ts`, `chain-judgments.test.ts` and `chain-gate.test.ts` (each ledger entry's chain stage, a ruling's apart from a judgment's); `:293` gains `chain-judgments.test.ts` and `chain-pull-request.test.ts` (both fix passes' sessions among the builders, the block's lines); `docs/iadd.md:144` gains `chain.test.ts`, `chain-judgments.test.ts`, `chain-gate.test.ts` and `chain-inspection.test.ts` (invariants 1, 3, 4, 5 and 6); `docs/product.md:38` gains `daemon-word.test.ts` (`wordOwed` and the failed commit in the lists). The other 46 lines stand as phase 6 left them. `trail/phases/phase-6.md` *The check lines* now holds the table of all 53 with the cases each line rests on, its row for line 48 naming both files, and `gaps.md`'s row of phase 6 says the fix pass read them. The evidence's commands, run again at `76b2a17d`: `git grep -n "StopFailure"` over the three files prints `agent-events.test.ts:18`, `:19`, `daemon-inbox.test.ts:180`, `:198` and `daemon.test.ts:303`, `:304`, and `git grep -l agentEventFor -- apps/desktop/test` prints `daemon.test.ts` alone, which the line now names. At `76b2a17d` `node scripts/documents-check.mjs` exited 0 with 8 documents, and the plan's `check:` listing exited 0 over 78 paths and 1 with `apps/desktop/test/daemon-nowhere.test.ts` added (executed).
location: `docs/iadd.md:144`, `docs/iadd.ko.md:144`, `docs/product.md:38`, `docs/product.ko.md:38`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/trail/phases/phase-6.md`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/gaps.md`
```

### 2. `docs/testing.md` says it restates neither what each layer may do nor the budgets, and its table restates what each layer may do

```iadd
severity: should
location: `docs/testing.md:3`, `docs/testing.ko.md:3`, `apps/desktop/scripts/layers.mjs:1-15`
evidence: read `docs/testing.md:3`, `docs/testing.md:10-15`, `docs/testing.ko.md:3`, `docs/testing.ko.md:10-15`, `apps/desktop/scripts/layers.mjs:1-15`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/frame/design.md:187`
```

Why it matters: a session that changes what a layer may do reads that `layers.mjs` is the one source and that this document "restates neither", edits the comment of `layers.mjs`, and leaves the table of *The layers* stating the old permission. Two copies of one fact then drift with nothing to say which one holds.

Claimed: `docs/testing.md:3` says "What each layer may do and each layer's budget for one file stand in `apps/desktop/scripts/layers.mjs`, ... and this document restates neither." Found: `docs/testing.md:10-15` is a table whose column *A case of it may* states what each layer may do, in the words of `apps/desktop/scripts/layers.mjs:5-12`. The frame asks for that table (`frame/design.md:342`, "*The layers*, with the table above") and asks only that the document state no budget (`frame/design.md:187`, "`docs/testing.md` cites it for the file budgets and states none"). The twin's line 3 says the same of both facts. What a layer may do is read by no code: `vitest.config.mts` and `test-times.mjs` read the names and `BUDGET_MS` alone, so the document's table can be the one source of the permissions, and the comment of `layers.mjs` can point at it.

```markdown
This document holds how a case of `apps/desktop/test/` is written, what a run of the suite costs and how it is read, and which runs a work item takes. A rule here ends with a `check:` line where a case holds it, and review reads the others. Each layer's budget for one file stands in `apps/desktop/scripts/layers.mjs`, which the suite's configuration `apps/desktop/vitest.config.mts` and its reporter read, and this document does not restate it. What a case of each layer may do stands in *The layers* below. The times of each whole run stand in `apps/desktop/measurements/suite-times.md`.
```

```markdown
이 문서는 `apps/desktop/test/`의 테스트를 어떻게 쓰는지, 테스트 묶음을 한 번 돌리는 데 무엇이 들고 그것을 어떻게 읽는지, 작업 하나가 어떤 실행을 거치는지를 담습니다. 규칙을 지키는 테스트가 있으면 규칙 끝에 `check:` 줄을 두고, 없는 규칙은 리뷰가 읽습니다. 레이어마다 파일 하나의 예산은 `apps/desktop/scripts/layers.mjs`에 있고, 테스트 설정 `apps/desktop/vitest.config.mts`와 시간 보고기가 그 파일을 읽습니다. 이 문서는 그 값을 다시 적지 않습니다. 레이어마다 테스트가 할 수 있는 일은 아래 「레이어」에 있습니다. 전체 실행마다 잰 시간은 `apps/desktop/measurements/suite-times.md`에 있습니다.
```

```js
// The layers of the desktop app's suite. Each test file opens with the line
// `// layer: <name>`, and `vitest.config.mts` runs it in the project of that
// name, under that layer's guards. What a case of each layer may do, and
// each layer's guard, stand in docs/testing.md *The layers*.
//
// The reporter `test-times.mjs` reports each file's time against its layer's
// file budget, in milliseconds, after a run, and blocks nothing.
```

The third block replaces lines 1 to 15 of `apps/desktop/scripts/layers.mjs`, the import lines after them unchanged. The fix pass may instead keep the list in `layers.mjs` and drop the table's column, which the frame's `frame/design.md:342` then states otherwise; either way one place states the permissions.

```iadd
verdict: fixed cf6bf721
answer: Applied as the paste-ready fix gives it, its first option: `docs/testing.md:3` and its twin now say that each layer's file budget stands in `layers.mjs` and what a case of each layer may do in *The layers* (「레이어」 in the twin), and the head comment of `layers.mjs` drops its list and points at that section for what a case may do and for each guard, which the table states and `frame/design.md:187` leaves to the document. The same fact stood in a third place, the stop `filesByLayer` throws, "scripts/layers.mjs says what a case of each layer may do", which `apps/desktop/test/layers.test.ts:67` pins; the stop now names `docs/testing.md *The layers*`, and the case was seen red with the message changed and its pin not (1 failed, 5 passed), then green with the pin changed (6 passed). The comments of `test/process-guard.ts`, `test/pty-guard.ts`, `test/built-app.ts` and `vitest.config.mts` that cite `(scripts/layers.mjs)` stay: each names the file that holds the layer's name and states its own guard. At `76b2a17d` `layers.test.ts`, `test-times.test.ts`, which imports `layers.mjs`, and `themes.test.ts`, which phase 6's cell names, passed in one run, 3 files and 28 cases (executed).
location: `apps/desktop/test/layers.test.ts:67`
```

### 3. `suite-times.md` dates whole run M3 after phase 5, and M3 ran at the commit before phase 5's first

```iadd
severity: should
location: `apps/desktop/measurements/suite-times.md:3`
evidence: executed `git log --oneline --reverse origin/release/v0.2.2..c2c9d796`, `git grep -n -F "1 to 5 and 7" c2c9d796`; read `apps/desktop/measurements/suite-times.md:3`, `apps/desktop/measurements/suite-times.md:27`, `<scratch>/200/m3-meta.txt`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/trail/phases/phase-5.md:5`
```

Why it matters: the file is where every later run is compared with these, and its opening sentence says the 283 s already holds phase 5's two test files and its gate. A later whole run that adds them reads as slower than M3 for a cause M3 never had.

Claimed: `suite-times.md:3` says "283 s at whole run M3, after its phases 1 to 5 and 7". Found: `m3-meta.txt` names `76a3fcb1`, and the log of the range puts `76a3fcb1` directly before `6064ac99`, phase 5's first commit (`trail/phases/phase-5.md:5`: "built at `76a3fcb1`"). The table row of the same file, line 27, says "M3, after phase 7", which agrees with the log. `git grep -n -F "1 to 5 and 7"` prints line 3 alone, a sample of the fact's other statements.

```markdown
**One whole run of the desktop app's suite on the owner's Mac took 789 s before issue #200 and 283 s at whole run M3, after its phases 1 to 4 and 7, and the three layers before the built app ended at 576 s and at 96 s.**
```

The block replaces the bold opening sentence of line 3, and the rest of the line stays.

```iadd
verdict: fixed 76b2a17d
answer: `apps/desktop/measurements/suite-times.md:3` now says "after its phases 1 to 4 and 7", as the paste-ready fix gives it, and the rest of the line stands. The evidence's `git grep -n -F "1 to 5 and 7"`, run again at `76b2a17d`, prints `trail/rounds/round-1.md:70` and `:75` alone, this record's own evidence line and its quote of the old text, which stand as the proofer's.
```

### 4. The frame states as this work's a change the target does not hold: phase 8's daemon reads, the step of `check`, the folder `<home>/bin` and Python in every macOS job

```iadd
severity: should
location: `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/frame/plan.md:22`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/frame/plan.md:76-79`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/frame/plan.md:102`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/frame/plan.md:110`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/frame/design.md:142`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/frame/design.md:145`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/frame/design.md:201`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/frame/design.md:330`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/frame/design.md:332`
evidence: executed `grep -n -i "phase 8\|fewer git\|kept count\|standsAt\|refsOf\|M4" agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/frame/*.md agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/gaps.md agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/changelog.md agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/pr.md` and `git diff origin/release/v0.2.2...c2c9d796 -- apps/desktop/src`; read `.github/workflows/check.yml:97-140`, `apps/desktop/scripts/test-in-electron.mjs:54-74`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/frame/design.md:78`, `agentory/threads/1795860148-the-suite-is-layered-and-each-case-is-cheap/trail/phases/phase-5.md:13`
```

Why it matters: the frame is what the inspector reads every party's account against, and a sentence that says what the work does is read against the target. Each sentence below says this pull request does something it does not, or does it otherwise, so the inspector meets a contradiction the frame should have settled, and *Operational impact* tells a reader of the plan that the daemon starts fewer git processes after this merge.

Grounds, each at its coordinate:

- **Phase 8, outside the notice's list.** The notice at `frame/design.md:78` names *Scope* item 17, the words in item 10, *The daemon's reads of git*, three scenario rows, the M4 row, the paragraphs of *The targets*, two *Removes* rows and phase 6's row as moved to #377. The search printed four more sentences of `frame/plan.md` and two of `frame/design.md` that state phase 8 as this work's, and the notice names none of them: `plan.md:22`, "A fourth, of the daemon's kept counts"; `plan.md:76`, "The reframe adds phases 7 and 8, and they are built before phases 5 and 6", with the estimate of phase 8 at `plan.md:79`; `plan.md:102`, "Phase 8 adds files of `apps/desktop/src/daemon/` to what this work changes"; `plan.md:110`, *Operational impact*, "**The daemon starts fewer git processes** ... A person sees the same lists"; `design.md:142`, "The owner took the second into this work item"; `design.md:145`, "Taken, as *Scope* item 17 states it". The diff of `apps/desktop/src` changes `daemon.ts#close` and `#readBranchNow` alone, and no read of git.
- **The step of `check`.** `design.md:330` says the step "fails unless `changes` succeeded and each of `unit` and `app` either succeeded or was skipped while `changes` printed `documents`", which passes `success documents success success`. `check.yml:136-140` passes two states alone and fails that one. `trail/phases/phase-5.md:13` names the departure, and the fold of phase 5 at `design.md:215-220` does not carry it.
- **The folder of git.** `design.md:201` says `<home>/bin` goes first on `PATH` and "A link is enough: git finds its own programs from the binary the link names". `test-in-electron.mjs:60-67` makes `<home>/git/bin` with links to `etc`, `libexec` and `share` beside it, since a link alone failed `git submodule add`. The fold at `design.md:205` says so beside the sentence and leaves it standing, which contract rule 19 rules out: "A correction written beside the sentence it corrects leaves both for the next reader to choose between."
- **Python.** `design.md:332` says "Each macOS job sets up Python 3.12". `check.yml:97-119`, the job `app`, sets up none, and the fold at `design.md:216` says so beside the sentence.

The method was the search on the evidence line for phase 8, and a read of *Data & interfaces* against `check.yml` and the launcher for the rest. Other folds also stand beside the sentence they narrow, such as `design.md:250` beside *Scope* item 7's "each case" and `design.md:276` beside item 8's copy. Those narrow a rule the phases then kept, and this finding does not list them; the fix pass owes a read of each fold against the sentence it amends.

```markdown
frame/plan.md:22, the fourth way, removed, and "A fifth, of the shards" becomes "A fourth, of the shards".

frame/plan.md:76: The reframe adds phases 7 and 8. Phase 7 is built before phases 5 and 6, and phase 8 left this work item for issue #377 (*Judgments of the run*). A phase keeps its number, ...
frame/plan.md:79: - Phase 8, the estimate the reframe made before it moved to #377: 40 to 80 s, ...

frame/plan.md:102: At the reframe the spawn again named no other work item, and `gh pr list --state open` on 2026-11-28 listed no open pull request. Phase 8, which would have added files of `apps/desktop/src/daemon/`, moved to #377, and this work changes `src/daemon/daemon.ts` alone there, for the close's wait (phase 2).

frame/plan.md:110: - **The daemon's close waits for its reads of git under way** (`src/daemon/daemon.ts#close`, phase 2). No setting, no stored file and no message of the protocol changes, and a person sees the same lists.

frame/design.md:142: ... The owner took the second into this work item on 2026-11-28 (*Scope* item 17), and moved it to issue #377 the same day, and the others stay out of it.
frame/design.md:145: - **Start fewer git processes.** Issue #377's, as *Scope* item 17 states it: ...

frame/design.md:201: - **`<home>/git/bin`, which holds one symbolic link, `git`, to the binary `realGit` gives, and `<home>/git/etc`, `libexec` and `share`, each a link to the folder of that name beside the binary's folder where one stands.** Where `realGit` gives a binary outside `/usr/bin`, `suiteEnvironment` puts `<home>/git/bin` first on `PATH`, in place of the binary's own folder. It makes no such folder and changes no `PATH` in the cases where phase 1's launcher changed none. Run through a link, git takes its own programs from the link's prefix, so the folders beside it are what `git submodule add` needs.
frame/design.md:205, the first bullet of *What phase 7 found*, removed.

frame/design.md:330, the cell *Runs* of `check`: one step that succeeds where `changes` succeeded and either `changes` printed `suite` and `unit` and `app` both succeeded, or `changes` printed `documents` and both were skipped, and fails in every other state
frame/design.md:332: `unit` sets up Python 3.12, as the one job did, for the pull request check's cases, and `app` sets up none, since no built-app file runs Python.
frame/design.md:216, the first bullet of *What phase 5 found*, removed.
```

```iadd
verdict: fixed c1d3bdb1
answer: The orchestrator folded this finding in `c1d3bdb1`, before this pass, and this pass made no change for it. In that commit `frame/design.md:201` names `<home>/git/bin` with the real prefix's `etc`, `libexec` and `share` linked beside the link, the cell of `check` at `frame/design.md:330` passes the two states `check.yml` passes and fails every other, `frame/design.md:332` gives Python to the `unit` jobs alone, and the notice at `frame/design.md:78` also names as #377's the bullet *Start fewer git processes*, the plan's order of the phases and its bullet on phase 8, the paragraph on phase 8 under *Overlap with the release* and the bullet of *Operational impact* on fewer git processes. This pass's read of the range found places `c1d3bdb1` left as they stood that the notice does not name, for the orchestrator to weigh: `frame/plan.md:22`, the fourth way, of the daemon's kept counts; `frame/plan.md:47`, the row of *Alternatives considered* that chooses the daemon's fewer processes; `frame/design.md:3`, "a daemon that asks git less"; `frame/design.md:142`, "The owner took the second into this work item", with no word of the move; `frame/design.md:253` and `:280`, folds of phases 2 and 3 that hand the daemon's git to *Scope* item 17 and phase 8; and `frame/design.md:205` and `:216`, folds that now repeat what `:201` and `:332` state. The evidence's `grep`, run again at `76b2a17d`, prints in the frame `plan.md:22`, `:47`, `:79`, `:90`, `:92`, `:102`, `:110`, `:119` and `design.md:78`, `:93`, `:100`, `:136`, `:138`, `:145`, `:161`, `:162`, `:165`, `:280`, `:288` to `:312` and `:364`, each a part the notice names as #377's, a row that says the move, or one of the places above; and `gaps.md:12`, `:14` and `pr.md:6`, which state M4 and the move as such.
```

## Confirmations

What matched, compliance first:

- **A case is rewritten, never dropped (read and executed).** The phase records' censuses hold against the trees. `round-1/census.py 928c7233 c2c9d796` reads the first string argument of each `it(` and `test(` in every test file at both commits: two titles are gone, and each is a title rewritten in place, `records-place.test.ts` (phase 5, `trail/phases/phase-5.md:7`) and `heavy-run.test.ts` (phase 6, `trail/phases/phase-6.md:16`). The chain's titles go from 179 in `chain.test.ts` to 180 in the five files, the one new being the close's case, and the daemon's from 416 static titles to 417 in the four files, the one new being *the inbox*'s close case, which phase 3's 441 run cases include. `pr-check.test.ts` gains one, the case of the check's git. The cases moved to a call call the stage's own readers and its own sentence: `chain-judgments.test.ts` *a round whose record the check would refuse* calls `src/daemon/chain.ts#roundRecordOf` and `#stoppedSays`, which `src/daemon/daemon.ts:3921` and `src/daemon/chain-command.ts:422` use, and expects the same sentences the chains of `928c7233` stopped with, and the group keeps one refused answer and both stage-stopping cases end to end.
- **`src/daemon/daemon.ts` (read).** `#readBranchNow` keeps each read in `branchReads` and lets it go once it ends, and `#close` waits for that set and for `readingCommits`, with each rejection caught. Nothing else changed in the file, and the frame names the change (`frame/design.md:252`). The reads the close now waits for are local git reads and the inspection's read: `#branchUp`, which makes a branch, is queued on `this.changing` and not awaited by `#readBranch`, so the close waits on no turn of a rename or a creation.
- **`chain_check.py` (read and executed).** `#git` keeps each answer under its root and arguments, `None` among them, in a module-level `ANSWERS`, and `#is_ancestor` reads through it, which adds the `-c` keys of `lib/gitcmd.py#argv` (they change `log` and `status` alone) and a timeout of 60 s. No file of `pr-check/` imports the module, and the check writes no file (`grep` for `open(..., "w")`, `write_text`, `os.replace`, `mkdtemp` printed nothing), so an answer given again is git's. The byte-for-byte parity is phase 4's executed probe, which this round did not write again; `pr-check.test.ts` passed its 27 cases here, the case of no command twice among them.
- **The launcher (read and executed).** `main` runs only where the launcher is the script Node started, writes the configuration, the template's empty `hooks` and `info`, and the wrapper at mode 0o555, runs it once, and removes the run's folder in a `finally`. `suiteEnvironment` changes `PATH` only on `darwin` where the first runnable `git` is `/usr/bin/git` and `xcrun` names a binary outside `/usr/bin`. Node's recursive `rmSync` unlinks the links to Xcode's `etc`, `libexec` and `share` without following them, which the passing runs after many removals show. No temporary folder named `owlery*` stood newer than this round's runs.
- **The stand-ins (read).** Every script phase 7 converted was a `/bin/sh` script: the diff `1e78419f..3df3d25d` removes 48 lines with `#!/bin/sh` and none with another interpreter. `git grep -n -E "0o755|0o700|0o777|0o555|chmodSync|#!/"` over the test folder, fixtures aside, prints the modes of files no case runs, `pane-chain.test.ts`'s launchers the product writes over, and the cases of `stand-ins.ts` itself. `standIn`'s fallback for another volume, which `gaps.md` hands this round, holds by reading: the path is removed, `linkSync` throws `EXDEV`, and the script is written whole with mode 0o755 and no `.body`; any other link error throws.
- **The gate and its documents-only decision (read and executed).** `scripts/gate.mjs` decides `documents` only where the change is not empty, every path is `CLAUDE.md`, either README, or under `docs/` or `agentory/`, and none is in `SUITE_READS`; every other state, a git call that fails among them, runs the suite or exits 1. The diff is from the merge base (`ref...HEAD`) with `--no-renames`, so a move into the documents names its old path, and the porcelain adds staged, changed and untracked paths. The for-each-ref pattern `refs/remotes/origin/release/` and the filter on `origin/main/*` give the remote-tracking branches alone. The class of documents the suite reads was listed by its producer, each read of a path above `apps/desktop/` in the tests, scripts, `build.mjs` and `src/`: the four of `SUITE_READS` and the reads of `pr-check/` and `.github/scripts/`, which are no documents; this is a sample for a path built in a spelling the search does not reach, which `docs/testing.md` *A document the suite reads* and `own-repository.ts#ownFile` hold. `node scripts/gate.mjs --decide --base origin/release/v0.2.2` printed `suite`, naming `.github/workflows/check.yml`, and the three test files of the gate, the leg and the layers passed.
- **`scripts/documents-check.mjs` (read and executed)** refuses what the old string in `agentory/config.json` refused: a missing twin of `README.md` or of a `docs/*.md` that is no `.ko.md`, another count of lines opening with `#` or `|`, and the ruled-out word in `docs/`, `README.md` and `README.ko.md`. It passed on the tree with 8 documents.
- **`check.yml` (read).** `changes` checks out the whole history, decides with `origin/$BASE` of the pull request, and runs the leg. `unit` and `app` run only on `suite`, three shards with `fail-fast: false`, the typecheck in shard 1, Python in `unit`. `check` runs `if: always()` and succeeds on `success suite success success` and `success documents skipped skipped` alone, so a failed, cancelled or skipped job the decision needs fails it, and so does a failed `changes`. `test` and `test:unit` with `test:app` cover the same four projects, and the typecheck runs once, as `pnpm -r run check` did. `agentory/config.json`'s `Broad gate` is `node scripts/gate.mjs`.
- **The layer lines and guards (read and executed).** The 93 test files name a layer each: 31 `logic`, 29 `process`, 14 `pty`, 19 `app`. `filesByLayer` throws at the configuration's load for a file with none, the `logic` project's setup file replaces each starter of `node:child_process`, the `logic` and `process` projects resolve `node-pty` to the pty guard, and `built-app.ts#appLayerOnly` throws outside `app`. Each command that starts the built app outside the default suite goes through the launcher and the configuration, so it runs with `OWLERY_TEST_LAYER` set.
- **The worlds' copies (read and executed).** `worlds.ts` rewrites the folder's unique name byte for byte in each file that held it and in each link's target, makes each stand-in a hard link to the wrapper again, keeps modes, and refuses a value that holds a function and a loose object that holds the name.
- **`docs/testing.md` and its twin**, beside finding 2: each other rule it states holds in the tree as read. The fetch it cites stands at `CLAUDE.md:16`. Each of its `check:` lines names a file holding a case of its rule, `repository-gate.test.ts` holding the case of `ownFile`'s refusal. Every target of every `check:` line of `docs/` stands (`xargs ls` over 78 paths, exit 0). Its dated sentence that each fixed wait of the chain's and the daemon's files carries the comment leaves out four delays inside fake adapters (`daemon.test.ts:690`, `:784`, `daemon-work-items.test.ts:1366`, `:2530`), which `trail/phases/phase-3.md:57` records as a stand-in's own delay with its own comment; no case waits on them, and no agent acts on the sentence, so it is no finding.
- **The new tests against their groups.** Each new file covers a unit no earlier file covered: the layers, the reporter, the launcher, the worlds, the stand-ins, the documents' leg and the gate. The new cases in existing groups each hold a path its group did not: the close's wait for `readBranchNow` and for the read of the commits, and the check's repeated git commands.
- **`pr.md` and `changelog.md`.** Each quote of `pr.md` stands in issue #200's body or in `frame/plan.md:119`, and the changelog's figures are M3's of `suite-times.md`. No `pr.<lang>.md` stands, since the pull request's language is English.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The other 38 `check:` lines of `docs/` the diff changes, each read case by case against every case of the nine split files; this round read them against keyword searches (finding 1) | `docs/architecture.md`, `docs/product.md`, `docs/iadd.md` and their twins | the fix pass of finding 1, which owes the class under contract rule 12 |
| The typecheck of the whole app with `allowJs`, the whole suite, the built-app files and `node scripts/gate.mjs` with no argument; this round ran nine test files of the three layers and no built-app file | the tree at `c2c9d796` | the orchestrator, at the broad gate (contract rule 2) |
| `check` on GitHub: the matrix's one result, each file in one shard, the shards' times, the reporter's step summary, and a rerun of two unplaced jobs | `.github/workflows/check.yml` | the orchestrator, from the pull request's first `check` run (*Q3*, *Q7*) |
| Why `daemon-work-items.test.ts` *work items* "lists after a restart the work items made before it, ..." left its folder half removed and once failed with `ENOTEMPTY` | `gaps.md`, its row of phase 3 | the orchestrator, at whole run M3 as `gaps.md` names it |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/documents-check.test.ts test/repository-gate.test.ts test/layers.test.ts` in `apps/desktop` at `c2c9d796` | 3 files, 23 passed, exit 0 |
| `node scripts/test-in-electron.mjs test/stand-ins.test.ts test/worlds.test.ts test/suite-environment.test.ts` | 3 files, 24 passed, exit 0 |
| `node scripts/test-in-electron.mjs test/pr-check.test.ts`, load 1.61 before and 2.53 after | 27 passed, exit 0, 44.3 s by the reporter |
| `node scripts/gate.mjs --decide --base origin/release/v0.2.2` at the worktree's top | `suite` on the output, the reason naming `.github/workflows/check.yml` on the error output, exit 0 |
| `node scripts/gate.mjs --decide --base origin/release/v0.2.2 extra` | `The gate takes no argument, or --decide --base <ref>.` on the error output, exit 1 |
| `node scripts/documents-check.mjs` | "The documents' leg passed: 8 documents, each with its Korean twin.", exit 0 |
| `python3 round-1/census.py 928c7233 c2c9d796 files`, from the worktree's top | 2,432 titles before and 2,497 after; 2 gone, each a title rewritten in place; the per-file counts above |
| `python3 round-1/waits.py` over the nine chain and daemon files and the two helpers | the fixed waits with no comment that opens with the phrase: polls of 20 ms, one wait whose comment stands two lines above it, and the four delays of fake adapters |
| `git grep -h -o -P '^\s*check: \K.*' -- 'docs/*.md' \| tr ' ' '\n' \| LC_ALL=C sort -u \| xargs ls > /dev/null` | exit 0, 78 paths |
| `find . -maxdepth 1 -newermt "2026-11-29T01:20:00" -name 'owlery*'` in the system's temporary folder after the runs | nothing |
