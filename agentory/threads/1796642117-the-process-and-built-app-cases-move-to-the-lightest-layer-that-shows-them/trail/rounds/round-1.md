# Review round 1: 1796642117-the-process-and-built-app-cases-move-to-the-lightest-layer-that-shows-them

```iadd
target: 9b1344c7 against origin/release/v0.5.0
```

The round reviews the range `origin/release/v0.5.0...9b1344c7`: phase 1's build in `1de7a16c` and `9bc6fbc0`, its records in `404446c4` and `c188dbcb`, and the orchestrator's folds in `84f3a743` and `9b1344c7`. No earlier round exists, so no fact is carried from one; every verdict below is this round's own. The work declares no `agentory/parity.json`. The clone is a `git clone --no-local` of the branch at `9b1344c7`, with the branch worktree's installed packages linked in for the runs.

## Findings

### 1. Phase 1 sorted the 55 `process` files it left by titles and a scan of what each case starts, where *Scope* item 1 promises a sort of each case by its body

```iadd
severity: must
kind: promise not shown
location: `agentory/threads/1796642117-the-process-and-built-app-cases-move-to-the-lightest-layer-that-shows-them/trail/phases/phase-1.md:627-687`, `agentory/threads/1796642117-the-process-and-built-app-cases-move-to-the-lightest-layer-that-shows-them/gaps.md:11-13`, `agentory/threads/1796642117-the-process-and-built-app-cases-move-to-the-lightest-layer-that-shows-them/frame/design.md:776`
evidence: read `agentory/threads/1796642117-the-process-and-built-app-cases-move-to-the-lightest-layer-that-shows-them/frame/design.md:23`, `agentory/threads/1796642117-the-process-and-built-app-cases-move-to-the-lightest-layer-that-shows-them/frame/design.md:44`, `agentory/threads/1796642117-the-process-and-built-app-cases-move-to-the-lightest-layer-that-shows-them/frame/design.md:776`, `agentory/threads/1796642117-the-process-and-built-app-cases-move-to-the-lightest-layer-that-shows-them/trail/phases/phase-1.md:627-687`, `agentory/threads/1796642117-the-process-and-built-app-cases-move-to-the-lightest-layer-that-shows-them/gaps.md:13`
```

Why it matters: *Scope* item 1 of `frame/design.md` (line 776) promises that each case of each `process` file of G6's table, but #1020's, is sorted by its body. G6 (line 44) says "Phase 1 reads the bodies of the files of this table". G3 (line 23) gives the reason that read is owed: outside the two files phase 1 changed, the cases that start nothing took 2.3 s, so "What is left to find is a case that starts a process although its fact is a decision from values, which only a read of the body shows." That read is the one part of the layer's 693.7 s the frame expected the phase to search, and the owner's words in `routing.md` ask for cases made lighter, not relabelled.

The build did not take that read. The table of the files left (`trail/phases/phase-1.md:627-687`) holds 55 rows, and 51 of them say "read by each title and by what each body and its groups' hooks name; no body read whole". Many of them confirm a G6 row that itself sorts nothing, such as "Sorted from what each case starts and from its name". The closing memo (`gaps.md:13`) names the gap under `## Not done` and gives it to "Work item (6) ... or a later round". The frame does not name that home, and no fold at `84f3a743` or `9b1344c7` narrows *Scope* item 1. A promise the frame states and the build leaves undone is not answered by the build's own memo, so this is a finding. The rows for `gate-reruns.test.ts`, `repository-gate.test.ts`, `test-failures.test.ts` and `gate-course.test.ts` were read by their bodies or groups, and they hold.

Which way the fix goes is the orchestrator's choice, since one way changes the frame:

```text
Either the build keeps the promise: a fix pass reads the body of each case of the
51 files whose row says "no body read whole", and for each file writes in
trail/phases/phase-1.md either the one-row ground it has now, stating what the
bodies start and why each start is the case's fact, or, where a body starts a
process for a fact that is a decision from values, a table of that file's cases
in H1's form with the case moved as Scope item 4 moves the built-app cases.

Or the frame narrows the promise: the framer folds frame/design.md Scope item 1,
G6's sentence "Phase 1 reads the bodies of the files of this table" and
frame/plan.md's Phase 1 Delivers cell to what the phase read (titles, the
groups' hooks and the scan of starts), and the orchestrator files an issue
for the read of those bodies. gaps.md's Not done then names that issue in
place of "Work item (6) ... or a later round".
```

```iadd
verdict: fixed 3336791f
location: `agentory/threads/1796642117-the-process-and-built-app-cases-move-to-the-lightest-layer-that-shows-them/frame/design.md`, `agentory/threads/1796642117-the-process-and-built-app-cases-move-to-the-lightest-layer-that-shows-them/frame/plan.md`, `agentory/threads/1796642117-the-process-and-built-app-cases-move-to-the-lightest-layer-that-shows-them/routing.md`, `agentory/threads/1796642117-the-process-and-built-app-cases-move-to-the-lightest-layer-that-shows-them/gaps.md`
answer: The second way of the paste-ready fix, taken by the owner's decision of 2026-12-08 and folded at 3336791f: `frame/design.md` G3, G6, *Scope* item 1 and *Scope*, Out, acceptance row 1 and H1, `frame/plan.md` (the chosen row on the weighing by time, the rows on the sort by method and on a fix pass reading the bodies, the phase 1 Delivers cell, the judgment of 2026-12-08) and `routing.md`'s issue bullet now say that phase 1 sorts the `process` files of G6's table by each case's title and by what each body and its groups' hooks start, one row each naming how far the file was read, and that the read of their bodies is #1020's. The build's table of the files left at `trail/phases/phase-1.md` states exactly that read, so it stands as written. The fix pass repaired the one statement HEAD still contradicted in a file it writes: the row of `gaps.md` *Not done* on the 55 files, which gave the read to "Work item (6) ... or a later round", names #1020 as the home (`frame/design.md` *Scope*, Out, and `frame/plan.md` *Judgments of the run*, 2026-12-08), drops the counts of lines and cases the sentence gave, and states *Scope* item 1 as folded; committed at 9e903924. The finding's `evidence:` names no command that lists places, so none is run again. The class of the statement, a sentence that gives the read of the bodies to work item (6) or a later round, was listed by `git grep -n -e 'Work item (6), whose measured run reads each' -e 'or a later round' -- agentory/threads/1796642117-the-process-and-built-app-cases-move-to-the-lightest-layer-that-shows-them` after the fix and prints only `round-1.md`, the finding's own text.
```

### 2. `tests-reading.test.ts` says no path of its shared run reaches a reader that a case expects for another path, and says two assertions show the fixture's and the workflow's readers end to end; both are false, because `heavy-runs.ts` in the same run reaches both readers

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/tests-reading.test.ts:57-63`, `apps/desktop/test/tests-reading.test.ts:150-151`, `apps/desktop/test/tests-reading.test.ts:158-159`
evidence: executed `node test_tmp_shared.mjs <clone>` (readersReached for each path of the shared run alone) and `sh test_tmp_listing.sh <clone>` (the command over each path of the shared run alone, filtered to the readers the cases expect); `git grep -n -e 'No path of the run reaches' -e 'only the case of a file' -e 'in the shared run' -e 'claude-stream.jsonl' -- apps agentory/threads/1796642117-the-process-and-built-app-cases-move-to-the-lightest-layer-that-shows-them`
```

Why it matters: the docstring of `sharedListing` (`apps/desktop/test/tests-reading.test.ts:57`) states the property the shared run rests on: "No path of the run reaches a reader that a case expects for another". The comment at line 62 says the fixture `claude-stream.jsonl` and the workflow `check.yml` join the run "for those cases' readers end to end". The comments at lines 150 and 158 say the assertions below them show the reader end to end "for the fixture" and "for the workflow".

The command run over each path of the shared run alone printed this (executed, `test_tmp_listing.sh`):

- `apps/desktop/src/daemon/heavy-runs.ts` reaches `citations.test.ts`, `file-sizes.test.ts` and `heavy-run.test.ts`;
- `docs/design.md` reaches `themes.test.ts`;
- `scripts/gate.mjs` reaches `citations.test.ts` and `repository-gate.test.ts`;
- `pr-check/lib/small_change.py` reaches `citations.test.ts` and the seven importers of `record-texts.ts` that case 2 expects;
- `.github/workflows/check.yml` reaches `citations.test.ts`;
- `apps/desktop/test/fixtures/claude-stream.jsonl` reaches `citations.test.ts` and `file-sizes.test.ts`.

So `heavy-runs.ts`, which case 1 needs, reaches the readers that cases 3 and 4 expect for the fixture and the workflow. The assertions at lines 151 and 159 pass whether or not the command walks the fixture's folder or the workflow's folder. They still show that the command prints a reader of `WALK_READERS`, which is all *Scope* item 2 asks, and each path's own walked readers are held by the calls of `readersOf`. The defect is in the sentences: the next person who adds a case that reads a walked reader from the shared run is told the run cannot answer one path's reader with another's, and it can. The readers the cases do expect per path from the shared run hold: `themes.test.ts`, `repository-gate.test.ts` and the seven importers of `record-texts.ts` are each reached by one path of the run alone, so a declared reader taken out of `scripts/suite-reads.mjs` fails its case (acceptance row 2).

The `git grep` above printed lines 57, 62, 63, 150 and 158 of the test file, and `trail/phases/phase-1.md:13`, the phase record's list of the shared run's paths, which is the build's account and owes no change. The search is on the claim's words, so it is a sample: a statement of the claim in other words escapes it. The snippet below covers the lines it printed in the test file. Dropping the two paths changes nothing a case asserts, since `heavy-runs.ts` stands under `apps/desktop/src`, a folder `WALK_READERS` walks, so a path under a walked folder still joins the run as *Scope* item 2 states. A fix pass that keeps the two paths rewrites the comments alone.

```ts
let shared: string[] | undefined;

/**
 * The listing's lines for the paths of the first four cases, from one start
 * of the command, which builds the whole import graph, made in this file's
 * process at the first case that reads it and kept in memory for the others.
 * Each reader a case expects of this run for one path is reached by that path
 * alone: `themes.test.ts` by `docs/design.md`, `repository-gate.test.ts` by
 * `scripts/gate.mjs`, and the importers of `record-texts.ts` by
 * `pr-check/lib/small_change.py`. `file-sizes.test.ts` and `citations.test.ts`
 * are reached by several paths of the run, `heavy-runs.ts` among them, so the
 * run shows only that the command prints a reader of `WALK_READERS`, and each
 * path's own walked readers are read through `readersOf`. The window's modules
 * reach the reader of `docs/design.md`, so `press.ts` and `index.html` stand
 * in no run with it.
 */
function sharedListing(): string[] {
  shared ??= listingOf(handed("apps/desktop/src/daemon/heavy-runs.ts", "docs/design.md", "scripts/gate.mjs", "pr-check/lib/small_change.py"));
  return shared;
}
```

At line 150, and the same at line 158 with `citations.test.ts`:

```ts
    // The command prints a reader of `WALK_READERS` end to end: `heavy-runs.ts`, under `apps/desktop/src`, reaches it in the shared run.
    expect(sharedListing()).toContain("apps/desktop/test/file-sizes.test.ts");
```

```iadd
verdict: fixed 9e903924
answer: The paste-ready fix is applied as written after the reading it is owed: the unit is `sharedListing` and the comments of two cases of `apps/desktop/test/tests-reading.test.ts`, the frame holds the file (*Scope* item 2), and the fix adds no unit and no count, since it names the members (`themes.test.ts` by `docs/design.md`, `repository-gate.test.ts` by `scripts/gate.mjs`, the importers of `record-texts.ts` by `pr-check/lib/small_change.py`). The shared run drops `.github/workflows/check.yml` and `test/fixtures/claude-stream.jsonl`, whose readers each stay held by the calls of `readersOf` of cases 3 and 4, and `heavy-runs.ts`, under `apps/desktop/src`, a folder `WALK_READERS` walks, keeps the end to end reach of `file-sizes.test.ts` and `citations.test.ts`. No case is new and no behaviour is added, so no mutation run applies and no case is shown red; the file ran green alone after the fix with `node scripts/test-in-electron.mjs test/tests-reading.test.ts` (10 tests, exit 0). The search the finding names, `git grep -n -e 'No path of the run reaches' -e 'only the case of a file' -e 'in the shared run' -e 'claude-stream.jsonl' -- apps agentory/threads/1796642117-the-process-and-built-app-cases-move-to-the-lightest-layer-that-shows-them`, run again after the fix, prints in the test file only line 90, 153, 155 and 163: the fixture's path in `REACHED` and in the case that reads it through `readersOf`, and the two rewritten comments that say `heavy-runs.ts` reaches the reader in the shared run, all true of HEAD. It prints in `trail/phases/phase-1.md` line 13, whose list of the shared run's paths still names `.github/workflows/check.yml` and `test/fixtures/claude-stream.jsonl`; that sentence states what phase 1 built at its commit and stays as it reads, and what HEAD holds is the four paths of `sharedListing`. The other lines it prints stand in `round-1.md`, the finding's own text.
```

## Confirmations

What matched: *Scope* item 2 at `apps/desktop/test/tests-reading.test.ts`. The command starts four times where it started eleven at the base (read: the base's cases start it once in case 1, once in case 2, three times each in cases 3 and 4, twice in the built-app case and once in the setup-file case). The path that names nothing and the setup file of the `process` and `pty` projects keep runs apart. The twenty paths of `REACHED` are read by `readersReached` in one `--eval` process. Acceptance row 3 holds: the run of `press.ts` with `no/such/path` and the run of `no/such/path` alone read the command's error stream and exit code. Acceptance row 9 holds: the shared run and the answers of `readersReached` stay in `let shared` and `let reached`, and nothing is written to a path two runs share (read, lines 51-100).

What matched: *Scope* item 3. `apps/desktop/test/launcher-words.test.ts` is a `logic` file. Its two calls cover each list of words the base's starts covered, but the one list (`--project app -t "a case"`) and the one row (`--project logic --all --shard=1/3`) that `launcher-list.test.ts:85-104` keeps as its two starts. Its scripts case asserts the base's words through `launcherWords` (read, and the diff of both files against the base). The crafter's account that `launcherWords` runs inside a `logic` worker is confirmed: the file ran green in 173 ms in this round's run (executed).

What matched: *Scope* items 4 and 5. Every case that left a built-app file stands in one file, and the counts agree. `launch.test.ts` lost 18 cases to `launch-measurement.test.ts`, `memory.test.ts` 30 to `memory-measurement.test.ts` and 1 to `memory-printer.test.ts`. `korean-input.test.ts` lost 14: 11 to `korean-pane.test.ts`, 2 to `korean-receiver.test.ts` and 1 to `built-app.test.ts`. `keep-awake.test.ts` lost 5, `slowed-page.test.ts` 1, and `running-case.test.ts` 3. `diff -w` of the base's `launch.test.ts` and `memory.test.ts` against the two measurement files shows only their head lines added (executed). The other moves carry their bodies verbatim, but for the folder of the case on `Received.typed`, now made with `mkdtempSync` in place of `temporaryRepository`, which asserts the same values (read).

What matched: the crafter's six overturned rows of G8, each a choice `frame/plan.md` *Alternatives considered* leaves to the build. `apps/desktop/test/korean-pane.ts:425-432` runs `sw_vers` through `execFileSync` in `versions`, so its case is `process`. `Received` at `apps/desktop/test/korean-pane.ts:197` reads a file and starts nothing. `endNow` is a unit of `apps/desktop/test/built-app.ts`, whose `process` file is `built-app.test.ts`. The mark's two groups of `running-case.test.ts` start no app, and the third group keeps the fixture that starts it (read).

What matched: H1 and H2 word for word. H1's tables in `trail/phases/phase-1.md` hold one table for each built-app file at `84f3a743` but the seven #1020 takes (executed: each `.test.ts` whose first line names `app` at `84f3a743`, against the tables' headings). They also hold one table for each of the three `process` files the phase changed. The table of files left holds each file of G6's table but the six *Scope*, Out names or work item (1) deleted, and `gate-course.test.ts` in addition (executed: the same comparison against G6's rows). Every `process` file at `84f3a743` stands in G6's table, its list under a second, G7 or *Scope*, Out (executed). H2's table has the columns H2 names in its order, a row for each of the 20 test files the phase changed or added, the commits, and the load before and after each run.

What matched: acceptance row 5. `korean:typed`, `measure:memory` and `measure:launch` at `apps/desktop/package.json:19-21` name `korean-input.test.ts`, `memory.test.ts` and `launch.test.ts`. Each still holds the group its variable runs, under `describe.runIf(TYPED)` and `describe.runIf(MEASURE)` (read).

What matched: acceptance row 8 and *Scope*, Out. `git diff --stat origin/release/v0.5.0...9b1344c7 -- apps/desktop/src apps/desktop/scripts` prints nothing, and the one change outside `apps/desktop/test` is `scripts/suite-reads.mjs:73`. There the readers of `apps/desktop/package.json` move from `korean-input.test.ts` and `launcher-list.test.ts` to `korean-receiver.test.ts` and `launcher-words.test.ts`, the files whose cases now read it (executed and read).

What matched: the crafter's account that the `check:` lines naming a file whose cases partly moved still name a file holding a branch of their rule. `docs/roadmap.md:32` names `korean-input.test.ts`, which keeps the replayed case and the typed run. G9 of `frame/design.md` decided that only the line of `docs/architecture.md` *Overall layout* moves, with the Korean cases' move to `logic` already in G8, so that line is no gap of the frame. Work item `1796557628`'s lines name `running-case.test.ts`, which keeps the call of `BuiltApp` the *Waits* rule states, and `launcher-list.test.ts`, which keeps both arms. Work item `1796625299`'s lines name `slowed-page.test.ts`, which keeps the started page (read).

What matched: the crafter's account that no helper or import is left unread. `npx tsc --noEmit -p . --noUnusedLocals` in `apps/desktop` names 15 unused names, none in a file of the range (executed). The same output shows no type error other than an unused name, which agrees with the account that `pnpm run typecheck` exited 0.

What matched: the crafter's mutation account on `scripts/suite-reads.mjs`. The probe of the command over each path of the shared run alone shows that `themes.test.ts`, `repository-gate.test.ts` and the readers of `pr-check` are reached by their own path alone. So taking each out of its declaration leaves it out of the shared run, and the case that expects it fails (executed, a probe and not a proof; the mutation run itself was not repeated).

One subject: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` in the clone printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base (executed), so no file is owed a line here. The largest file the range changed is `tests-reading.test.ts`, at 327 lines.

Not a finding: `holdsOf` stands in both `keep-awake.test.ts` and `keep-awake-hold.test.ts`, each a wrapper over `keep-awake-holds.ts#childrenHolding` that adds its file's cleanups. A test-file helper reads no frame fact, and the duplicate is three lines.

When this round's findings are answered, what comes due is the orchestrator's runs on the real path and then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and the inspector's spawn after them.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The built-app files the range changed, each run: `keep-awake.test.ts`, `korean-input.test.ts`, `launch.test.ts`, `memory.test.ts`, `slowed-page.test.ts` and `running-case.test.ts`. This round ran no `app` file; the crafter's account says each passed alone with `OWLERY_BACKGROUND=1`. | `apps/desktop/test/` | The orchestrator's broad gate, as `gaps.md` *Not verified* names it |
| The whole suite at `9b1344c7`, labelled `unverified`: the listing names every test file for the range's change, and contract rule 2 leaves the whole run to the broad gate. | the range | The orchestrator's broad gate |
| Whether the settle of release 0.5.0 adds `running-case-mark.test.ts` and `running-case-projects.test.ts` to the `check:` line work item `1796557628` gives its *Waits* rule. The line still names a file that holds the rule's call of `BuiltApp`, and the mark the rule names is now pinned in the two new files. | `agentory/threads/1796557628-the-daemon-pty-and-process-cases-wait-on-time/frame/design.md:296`, `:301` | The orchestrator, at the settle of release 0.5.0 |
| The H2 times and the slowed runs under `OWLERY_TEST_SLOW=1`. This round did not run them again; its run of 14 files took `tests-reading.test.ts` 20.3 s beside the others. | `agentory/threads/1796642117-the-process-and-built-app-cases-move-to-the-lightest-layer-that-shows-them/trail/phases/phase-1.md:690-726` | Work item (6), whose measured run reads the files against these times |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs` in `apps/desktop` over the 7 `logic` and 7 `process` files the range changed or added | 14 files and 89 tests passed, exit 0; the longest `logic` file was `korean-pane.test.ts` at 1.8 s and the longest `process` file `tests-reading.test.ts` at 20.5 s |
| `node scripts/test-in-electron.mjs` in `apps/desktop` over `reach-guard`, `layers`, `file-sizes` and `citations` | 4 files and 40 tests passed, exit 0 |
| `node test_tmp_shared.mjs <clone>`: `readersReached` for each of the six paths of the shared run alone | `heavy-runs.ts` and `claude-stream.jsonl` reach `file-sizes.test.ts` and `citations.test.ts`; `scripts/gate.mjs`, `small_change.py` and `check.yml` reach `citations.test.ts` |
| `sh test_tmp_listing.sh <clone>`: the command over each of the six paths alone, filtered to the readers the cases expect | as finding 2 lists; `themes.test.ts`, `repository-gate.test.ts` and the seven importers of `record-texts.ts` each come from one path alone |
| `npx tsc --noEmit -p . --noUnusedLocals` in `apps/desktop` | exit 2 with 15 unused names, none in a file of the range |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` | no file grew past the guide, exit 0 |
