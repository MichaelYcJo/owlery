# Phase 6: 1795860148-the-suite-is-layered-and-each-case-is-cheap

## What this phase found

The phase was built at `9d7c6235` in three commits. `7900d3b0` pointed each `check:` line that named `chain.test.ts` or `daemon.test.ts` at the split files, and fixed the docstrings of `PLUGIN_ROOT_MARKER` and `PIN_HELD_FOR_THE_PLUGIN` in `records-place.test.ts` and one case's title in `heavy-run.test.ts`. `35e33f50` added `docs/testing.md` with its twin and `apps/desktop/measurements/suite-times.md`, moved the last bullet of `docs/architecture.md` *Measure before building* out of both editions, and changed `CLAUDE.md` and both READMEs. `7dd1018d` added `changelog.md`. After the read of the range, `10dba443` said in `docs/testing.md` what a built-app file is, called the guard 가드 in the twin, rewrote one phrase of the twin, and dated the changelog's figures. Every run below used `ELECTRON_OVERRIDE_DIST_PATH` naming the main checkout's Electron, with at most three files a command and one command at a time. `<p6>` is `<scratch>/1795860148-the-suite-is-layered-and-each-case-is-cheap/phase-6`.

### The frame, judged before the build

The frame holds for *Scope* items 10, 13 and 14, with the departures below. Each is judged against the document named.

- **The measurements are the baseline and whole runs M1, M1b, M2 and M3, and no M4.** `frame/plan.md`'s row for phase 6 and `frame/design.md` *Scope* item 10 name the runs "after phase 8" and M4, and the design's notice moves phase 8 and M4 to #377. The spawn named the baseline, M1, M2 and M3. `suite-times.md` records M1 at `ad0e646b`, 449 s with 18 failures, beside M1b at `6237a4f2`, 450 s, since both stand in `<scratch>/200/`. The row's words and item 10's are the orchestrator's to fold.
- **`docs/testing.md` *The budget* holds the targets alone, and the measured values stand in `suite-times.md`.** `frame/design.md` *`docs/testing.md`* asks for "the targets table of this design with its dates", which holds the values measured before and at M2. Judged against `skills/core/SKILL.md` *The rule a mechanism is kept against*, "A fact has one source": the measured values of a run are the measurement file's, and the section cites it. The file budgets are `BUDGET_MS` of `scripts/layers.mjs`, and the targets table states none of them, as the design's *The layers* asks.
- **The document has two sections the design's list does not name**: *A case that only reads an input is a call* and *`check` on GitHub*. The spawn lists both subjects. The design puts the first in `frame/design.md` *The chain's and the daemon's files* and the second in *The runs of a work item*, and each is a rule of its own with its own grounds.
- **The moved bullet's facts stand in two sections.** Its rule on when an agent runs the built-app files is in *The runs of a work item*, with the change the design gives it: a phase or a fix pass runs them in a batch only where it changed what the built app is built from, and no built-app run follows the gate. Its sentence that the files share no app, with the measurement of `built-app-launch.md`, is in *The layers*. Its sentence that a built-app file is one that imports `buildApp`, false since phase 1, became "a test file of the layer `app`". The bullet before it in *Measure before building*, on `OWLERY_BACKGROUND=1`, stays and ends with a link to *The runs of a work item*.
- **`CLAUDE.md`'s one bullet became two**: how an agent starts the app stays with *Measure before building*, and how a case is written and which runs a work item takes points at `docs/testing.md`, as `frame/design.md` *`docs/testing.md`* asks.
- **The case title of `heavy-run.test.ts` changed with the comments.** The spawn named "`heavy-run.test.ts:247`", which is the case's title. The title now says the runner reads the earlier form "as in a repository whose records have not moved yet". It is a rename of one case, so its run is the proof: `-t "records have not moved yet"` ran it, 1 passed and 10 skipped (executed, `<p6>/title.log`).
- **`changelog.md` ends with a `### Process changes` table**, since the diff changes `CLAUDE.md`, as `docs/layout/the-record-layout.md` *A change writes fragments, never a shared file* asks. Its source is issue #200, since the branch's commits do not stand after a squash.

### The check lines

The class is every `check:` line of `docs/*.md` that names `chain.test.ts` or `daemon.test.ts`. `git grep -c -P '^\s*check: .*\b(chain|daemon)\.test\.ts' -- docs` listed 42, 1 and 10 lines in `architecture.md`, `iadd.md` and `product.md` and the same in each twin at `9d7c6235`, which is contract rule 12's third method. The twins' `check:` lines were the same, line for line and at the same line numbers, before and after (executed: `diff` of each pair's `grep -P '^\s*check: '`, no difference).

Each rule was read against the titles of the nine files' cases, `<p6>/titles-*.txt`, by the rule's bold sentence and, where that did not settle it, its whole paragraph, and by a search of the files' text for the message or field the rule names. A line names, in place of the old name, each split file whose cases hold the rule, and keeps every other target in its order. It gains no file the old name did not hold: a case of `chain.test.ts` that holds a daemon rule, such as the hold on the Mac a chain keeps, was not added to the rule's line. `<p6>/repoint.py` made the changes with an assertion for each line that it stood as read and named the old file once, and `<p6>/repoint.log` holds each line before and after.

| Line, the same in its twin | It named | It names now |
|---|---|---|
| `docs/architecture.md:37` | `daemon.test.ts` | `daemon-inbox.test.ts` |
| `docs/architecture.md:39` | `daemon.test.ts` | `daemon.test.ts` |
| `docs/architecture.md:43` | `daemon.test.ts` | `daemon-inbox.test.ts` |
| `docs/architecture.md:45` | `daemon.test.ts` | `daemon-inbox.test.ts` |
| `docs/architecture.md:48` | `daemon.test.ts` | `daemon-inbox.test.ts` |
| `docs/architecture.md:65` | `daemon.test.ts` | `daemon.test.ts` |
| `docs/architecture.md:90` | `daemon.test.ts` | `daemon.test.ts` |
| `docs/architecture.md:93` | `daemon.test.ts` | `daemon.test.ts` |
| `docs/architecture.md:96` | `daemon.test.ts` | `daemon.test.ts` |
| `docs/architecture.md:99` | `daemon.test.ts` | `daemon.test.ts` |
| `docs/architecture.md:102` | `daemon.test.ts` | `daemon.test.ts` |
| `docs/architecture.md:118` | `daemon.test.ts` | `daemon.test.ts`, `daemon-word.test.ts` |
| `docs/architecture.md:124` | `daemon.test.ts` | `daemon-word.test.ts` |
| `docs/architecture.md:149` | `daemon.test.ts` | `daemon-work-items.test.ts` |
| `docs/architecture.md:168` | `daemon.test.ts` | `daemon-word.test.ts` |
| `docs/architecture.md:250` | `daemon.test.ts` | `daemon-work-items.test.ts` |
| `docs/architecture.md:253` | `daemon.test.ts` | `daemon-work-items.test.ts` |
| `docs/architecture.md:256` | `daemon.test.ts` | `daemon.test.ts` |
| `docs/architecture.md:259` | `chain.test.ts` and `daemon.test.ts` | `chain-pull-request.test.ts` for `chain.test.ts`; `daemon.test.ts`, `daemon-inbox.test.ts` for `daemon.test.ts` |
| `docs/architecture.md:265` | `daemon.test.ts` | `daemon-work-items.test.ts` |
| `docs/architecture.md:274` | `daemon.test.ts` | `daemon-work-items.test.ts` |
| `docs/architecture.md:276` | `daemon.test.ts` | `daemon-work-items.test.ts` |
| `docs/architecture.md:290` | `chain.test.ts` | `chain.test.ts`, `chain-judgments.test.ts`, `chain-gate.test.ts`, `chain-inspection.test.ts` |
| `docs/architecture.md:293` | `chain.test.ts` | `chain.test.ts`, `chain-inspection.test.ts` |
| `docs/architecture.md:299` | `daemon.test.ts` | `daemon-inbox.test.ts` |
| `docs/architecture.md:302` | `daemon.test.ts` | `daemon-word.test.ts` |
| `docs/architecture.md:305` | `daemon.test.ts` | `daemon-work-items.test.ts` |
| `docs/architecture.md:323` | `chain.test.ts` | `chain.test.ts`, `chain-judgments.test.ts` |
| `docs/architecture.md:326` | `chain.test.ts` | `chain.test.ts` |
| `docs/architecture.md:332` | `daemon.test.ts` | `daemon-inbox.test.ts` |
| `docs/architecture.md:335` | `chain.test.ts` | `chain.test.ts`, `chain-judgments.test.ts` |
| `docs/architecture.md:338` | `chain.test.ts` | `chain.test.ts`, `chain-pull-request.test.ts` |
| `docs/architecture.md:341` | `chain.test.ts` | `chain.test.ts`, `chain-gate.test.ts`, `chain-inspection.test.ts` |
| `docs/architecture.md:344` | `chain.test.ts` and `daemon.test.ts` | `chain-pull-request.test.ts` for `chain.test.ts`; `daemon-word.test.ts` for `daemon.test.ts` |
| `docs/architecture.md:347` | `chain.test.ts` | `chain-gate.test.ts` |
| `docs/architecture.md:350` | `daemon.test.ts` | `daemon-inbox.test.ts`, `daemon-word.test.ts` |
| `docs/architecture.md:377` | `daemon.test.ts` | `daemon.test.ts` |
| `docs/architecture.md:478` | `daemon.test.ts` | `daemon.test.ts` |
| `docs/architecture.md:484` | `daemon.test.ts` | `daemon.test.ts` |
| `docs/architecture.md:487` | `daemon.test.ts` and `chain.test.ts` | `daemon.test.ts` for `daemon.test.ts`; `chain.test.ts` for `chain.test.ts` |
| `docs/architecture.md:490` | `daemon.test.ts` | `daemon.test.ts` |
| `docs/architecture.md:519` | `daemon.test.ts` | `daemon.test.ts`, `daemon-inbox.test.ts`, `daemon-word.test.ts` |
| `docs/iadd.md:144` | `chain.test.ts` | `chain-pull-request.test.ts` |
| `docs/product.md:14` | `daemon.test.ts` | `daemon-inbox.test.ts` |
| `docs/product.md:38` | `daemon.test.ts` | `daemon-inbox.test.ts` |
| `docs/product.md:41` | `daemon.test.ts` | `daemon-work-items.test.ts` |
| `docs/product.md:44` | `daemon.test.ts` | `daemon-inbox.test.ts` |
| `docs/product.md:47` | `daemon.test.ts` | `daemon-inbox.test.ts` |
| `docs/product.md:56` | `daemon.test.ts` | `daemon-inbox.test.ts` |
| `docs/product.md:59` | `daemon.test.ts` | `daemon-work-items.test.ts`, `daemon-inbox.test.ts` |
| `docs/product.md:76` | `daemon.test.ts` | `daemon-inbox.test.ts` |
| `docs/product.md:78` | `chain.test.ts` | `chain.test.ts`, `chain-inspection.test.ts` |
| `docs/product.md:176` | `daemon.test.ts` | `daemon-work-items.test.ts` |

Three verdicts rest on less than a case whose fact is the rule.

- `docs/architecture.md:149`, a press that refreshes an account's usage. No case of the four daemon files sends `refreshUsage`. `daemon-work-items.test.ts` *work items* "carries only the fields the protocol names, none of them a vendor's" holds `refreshesUsage` among the fields of `ready`, which is the daemon's side of the rule. `daemon.test.ts` *keeping the Mac awake* lists the same fields in a case whose fact is the hold, and the line does not name it.
- `docs/architecture.md:347`, the heavy commands. The daemon's chain asks for the gate's turn in `chain-gate.test.ts` *the machine's turn*. The case of `chain.test.ts` "starts the sessions that wait for the machine in their order" holds the cap on agents of line 487, which keeps `chain.test.ts`.
- `docs/architecture.md:290`, the records Owlery writes and commits. `chain-pull-request.test.ts` is left out, since the pull request stage commits nothing (`docs/architecture.md:344`).

### The guidance's probe

The probe *Stand-ins* gives for the first-run check was run once as written, with `TMPDIR` naming `<p6>/probe/` (executed): the first run took 0.49 s and the second 0.00 s.

### The measurements

`suite-times.md`'s figures were read by `<p6>/times.py` from vitest's JSON reports `<scratch>/200/local-run.json`, `m1.json`, `m1b.json`, `m2.json` and `m3.json`, with each run's commit, wall time and load from the `-meta.txt` beside each, and the runner's from `<scratch>/200/ci-measure-1.md` (executed, read). A file's layer is the first line of the file in the worktree, and each file of the five reports stands there. Two built-app files, `pane-session.test.ts` and `role-session.test.ts`, skip every case and show a start at 0 in each report, so the built-app files' span starts at the first built-app file that ran a case. The figures agree with `frame/design.md` where the design gives one: 1,706.5 s, 940.4 s, 124.8 s and 127.0 s.

### The phase's set

The phase changed documents, two comments and one case's title, and no unit that adds behaviour, so no case was written and no mutation run is owed (`skills/verify/SKILL.md` *The narrow command still has to be able to fail*). The set is the files the phase changed that a suite runs, `records-place.test.ts` and `heavy-run.test.ts`, and the file the *Verified by* cell names, `themes.test.ts`. Each command ran at the tree noted (executed):

- `node scripts/documents-check.mjs`: "The documents' leg passed: 8 documents, each with its Korean twin.", exit 0, on the tree `35e33f50` committed and again on the tree `10dba443` committed.
- The cell's listing, `git grep -h -o -P '^\s*check: \K.*' -- 'docs/*.md' | tr ' ' '\n' | LC_ALL=C sort -u | xargs ls > /dev/null`: exit 0 at `35e33f50`, over 71 paths, the nine split files among them. The same list with `apps/desktop/test/daemon-nowhere.test.ts` added exited 1.
- `node scripts/test-in-electron.mjs test/themes.test.ts test/records-place.test.ts test/heavy-run.test.ts` at `35e33f50`: 3 files, 71 passed, exit 0, the load 1.68 before and 1.78 after (`<p6>/set.log`).
- `node scripts/gate.mjs --decide --base origin/release/v0.2.2` at `35e33f50`: `suite`, since the change holds `.github/workflows/check.yml`.

No file of the set belongs to the built-app suite, and the phase changed nothing the built app is built from.
