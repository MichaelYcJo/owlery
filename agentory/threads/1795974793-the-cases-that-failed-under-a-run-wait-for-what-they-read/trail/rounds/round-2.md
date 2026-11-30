# Review round 2: 1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read

```iadd
target: 408d7b5b, fixes aaaff198..408d7b5b
```

A verifying round over round 1's fix pass. The range holds the framer's fold `1abf5572`, the fixes `eca15492`, `77bbf12f` and `367b04fb`, the header fix `871fdd17`, the close blocks `bbc8f0b7` and the orchestrator's fold `408d7b5b`. No merge of the base stands in it. The code reviewed is `git diff aaaff198 408d7b5b -- apps/desktop`.

The round also read every change of the range to `frame/design.md`, `frame/plan.md`, `gaps.md`, `changelog.md` and `pr.md`, with `git diff --word-diff`. It then searched the records with `git grep -n -i -E` at `408d7b5b` for each statement of a signal, a measure, `sizeOf`, `pickedIssue` and `redraw`, and read each one it printed against the fix diff. The rest of those files was read whole at `e18d976f` by round 1, and no commit of the range touches it. That read is carried and not repeated.

Carried from round 1, not re-established: where the close, `measureWorktree`, `pickedIssue`, `issues.ts#issue`, `MachineReader` and `IssueField#draw` stand, and the 5 s of `main/daemon-client.ts#stopDaemon`. Each coordinate was opened again at the target, where the fix diff moved it.

On the fix pass's unread rest of `Daemon`, the round read it where the changed parameters reach:

- `sizeOf` has one caller, `daemon.ts:3401`.
- `pickedIssue` has two callers: the creation of one issue (`daemon.ts:1327`) and `handOver` (`daemon.ts:2769`). `handOver` reads every issue before it makes anything, and throws at the first read that fails, so a read the close ends leaves nothing made there either.
- `issues.ts#issue`'s other callers, `listIssues`, `readIssue` and `searchIssues`, get a `GitHubCli` with no `ended` and run as before. A `gh issue` ended by the signal answers with `code === null`, which `issueFailure` returns before it runs `git remote` (`issues.ts:141-147`).
- Every other call of `draw` passes no argument, so it scrolls as before (`issue-field.ts`, 22 calls, read).

The fixes changed nothing else the round found.

## Findings

### 1. `SYSTEM.du` hands `execFile` the close's signal, and no case would fail without it

```iadd
severity: should
location: `apps/desktop/src/daemon/machine.ts:63`, `apps/desktop/test/machine.test.ts:168`
evidence: executed `node test_tmp_du_signal.cjs <worktree>/node_modules` and `node test_tmp_du_exit.cjs <worktree>/node_modules` (Node 22.14.0, under the lock and `caffeinate -s -i`); read `apps/desktop/src/daemon/machine.ts:63`, `apps/desktop/test/machine.test.ts:168-174`, `apps/desktop/test/daemon.test.ts:3039-3062`
regression: round-1#1
```

Why it matters: the unit is `SYSTEM.du` at `machine.ts:63`, which the fix `eca15492` changed. `frame/design.md` *Scope* item 2, as the fold after round 1 states it, says the close ends a measure's `du` by the daemon's `ending` signal. The fix makes `SYSTEM.du` pass `signal: ended` to `execFile`, but it pins only the two hand-offs above it. `machine.test.ts` *reads a folder's size with one `du`, handing it the signal …* gives `readMachine` a stand-in `du`. `daemon.test.ts` *ends at its close the measure of a worktree under way …* gives the daemon a stand-in `sizeOf`. So the guard comes from the fix itself, and nothing holds it: with `signal: ended` deleted from `machine.ts:63`, both cases still pass, and the close again waits out a real `du` past the app's 5 s stop.

The close block says the behaviour was read from Node's `execFile` documentation. This round ran it instead, on Node 22.14.0 and not on the Electron 45 Node the daemon runs on, so it is a probe and not a proof:

- A `du -sk` of the worktree's `node_modules`, aborted 50 ms after its start: the callback ran at 53 ms with an `AbortError` and an empty `stdout`. The process exited by SIGTERM at 53 ms.
- A signal that had already fired before the call: the read resolved with an empty `stdout` and threw nothing. So `sizeIn` gives `null`, which the measure keeps as no size.

The second behaviour is what a case can pin without timing: a read made with a signal that already fired gives no size, and the same read without the signal gives one. That needs a real `du`, so the case belongs in a `// layer: process` file. `machine.test.ts` is `// layer: logic` and starts no process.

```ts
// apps/desktop/test/machine-du.test.ts   # FILE NOT IN TREE: a process-layer file of the machine reader's real probes
// layer: process
import { mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readMachine } from "../src/daemon/machine";

describe("the machine's own `du`", () => {
  it("is handed the signal the size is read with: a read whose signal fired gives no size, and the same read without it gives the folder's, so the daemon's close ends a `du` under way", async () => {
    const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-du-")));
    try {
      writeFileSync(join(folder, "a"), "x".repeat(8192));
      // No probe is given, so the reader runs /usr/bin/du itself (`machine.ts#SYSTEM`).
      const reader = readMachine({}, {});
      expect(await reader.sizeOf(folder)).toBeGreaterThan(0);
      const ended = new AbortController();
      ended.abort();
      expect(await reader.sizeOf(folder, ended.signal)).toBeNull();
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  });
});
```

Precondition: `readMachine({}, {})` reads `OWLERY_MACHINE` from the `env` it is given, so `{}` keeps the system probes. The rest of its probes, memory and cores, read the system at construction without any process the case waits for (read at `machine.ts:94-116`). The case is shown red by deleting `signal: ended` at `machine.ts:63`: the second read then gives the folder's size.

```iadd
verdict: fixed 8fb36c1e
location: `apps/desktop/test/machine-du.test.ts`
answer: The snippet was applied as `apps/desktop/test/machine-du.test.ts`, with an opening comment that says what the file holds. Its first line is `// layer: process`, which `scripts/layers.mjs#filesByLayer` reads to place every `*.test.ts` under `test/` in its layer's project, so the file runs in the `process` project, which may start a process. No test file lists the real `test/` folder; `layers.test.ts` reads fixture folders (read). The case ran green under Electron's Node through `node scripts/test-in-electron.mjs test/machine-du.test.ts test/machine.test.ts`, under the lock and `caffeinate -s -i`: `|process| test/machine-du.test.ts (1 test)`, 43 cases with `machine.test.ts` (executed). That answers this round's *Not judged* row on Electron 45.3.3's Node for a signal that already fired. `agentic mutate src/daemon/machine.ts --replace 'timeout: 120_000, signal: ended }' 'timeout: 120_000 }'` over the file was red, "expected 8 to be null" (executed). The case does not time a `du` aborted part way through, as the finding proposes.
```

### 2. The new form case's name cites round 1's finding, which the settle removes

```iadd
severity: should
location: `apps/desktop/test/work-item-form.test.ts:588`
evidence: read `apps/desktop/test/work-item-form.test.ts:588`; executed `git grep -n "round 1, finding\|round-1" -- apps/desktop/test` at `408d7b5b`, which prints this name and fixtures of round records alone
regression: round-1#4
```

Why it matters: the unit is the case `77bbf12f` added, *keeps the Issue field's list where the person scrolled it when the daemon's lists draw the field again, away from the highlighted row (round 1, finding 4)*. `frame/design.md` *Scope* item 5 and *Data & interfaces* now state the kept scroll as part of #440's fix. The fix named the case after this work item's review record instead, which the settle removes with the work item's directory. A suite's case name then cites a record that no longer stands, and no search that the settle makes reads names of cases (contract rule 19). The other case names of the file and the suite cite an issue or a scenario, as `(issue #223)` and `(#397)` do. The `git grep` above is a sample: a citation of the record in other words escapes it.

```ts
  it("keeps the Issue field's list where the person scrolled it when the daemon's lists draw the field again, away from the highlighted row (issue #440)", async () => {
```

```iadd
verdict: fixed 0179f6bf
answer: The case's name now ends "(issue #440)". A name change adds no behaviour, so the existing case proves it at its new name: `work-item-form.test.ts` passed alone, 20 cases, with the case listed by its new name (executed, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/work-item-form.test.ts` under the lock and `caffeinate -s -i`). `git grep -n 'round 1, finding 4' -- apps/desktop` now prints only `chain-judgments.test.ts:766`, a comment another work item wrote. The finding's search, run again at `0179f6bf` (executed), prints fixtures of round records and cites of other work items' rounds that this work item did not write: `work-item-form.test.ts:538` and `issues.test.ts:113` in case names, and `view.test.ts:5749`, `role-bundle.test.ts:411` and `chain-judgments.test.ts:766` in comments. They stand because renaming them is not this round's finding: it is the settle's or an issue's, which the orchestrator decides. No record of this work item names the case by its old name (`git grep` over the work item's directory outside `trail/rounds/`, executed).
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the close ends both processes, and each is waited for:

- `measureWorktree` gives `this.ending.signal` to `sizeOf` (`daemon.ts:3401`), and `sizeOf` and `du` pass it on (`machine.ts:63`, `:115`).
- `pickedIssue` gives `ended: this.ending.signal` (`daemon.ts:2700-2702`), and `issues.ts#issue` passes `cli.ended` to `runProcess` (`issues.ts:153`).
- `this.ending` fires after the close's commit wait (`daemon.ts:1140`), and at once where nothing is being written.

The four new cases and the old measure case passed under the lock and `caffeinate -s -i`, five cases in 1.4 s (executed, `node scripts/test-in-electron.mjs test/machine.test.ts test/issues.test.ts test/daemon.test.ts test/daemon-work-items.test.ts -t …`). Their red runs are the fix pass's claim, read and not run again. The `post-checkout` hook is named where finding 1 asked. `gaps.md:27` names it beside the 5 s stop, and `Daemon#close`'s docstring says it runs to its end (`daemon.ts:1093-1094`). `changelog.md`'s first item and the rule `frame/design.md:102` name both ends. Finding 1 above is about the pin of `machine.ts:63` alone.

```iadd
confirms: round-1#2
```
What holds: `frame/design.md:63`, `:66` and `:93-95` name #485 and #441, and `gaps.md:24` and `:28` name #485 and #488. Round 1's search, run again at `408d7b5b`, prints no prediction of a filing outside `trail/` (executed). It prints `trail/phases/phase-2.md:31`, a phase's account, which the finding left as it was.

```iadd
confirms: round-1#3
```
What holds: `gaps.md:29` lists the three commands that end in `wait` without ignoring the signal, the stand-in for git by its case's name, and says what the search reaches and what escapes it. `frame/design.md:56` says that a `wait` after a lone `&` escapes phase 4's search. Round 1's search, run again at `408d7b5b`, prints the same three shell `wait`s: `chain-gate.test.ts:54`, `daemon-work-items.test.ts:1641` and `gate.test.ts:81` (executed). The fix diff's stand-in for `gh` ends in `exec sleep 60` and adds none. The case `gaps.md:29` names, `chain-gate.test.ts` *ends the command at its time limit …*, stands at `:356`, and its `trap 'exit 0' TERM` stands at `:358` (executed, `grep -n`).

```iadd
confirms: round-1#4
```
What holds: `draw(scroll = true)` scrolls to the highlighted row only where `scroll` holds (`issue-field.ts:173`, `:203`). `redraw` is `() => draw(false)` (`:292`), and every other call is `draw()` (read). The built-app case `work-item-form.test.ts:588` asserts the kept `scrollTop` and the highlight after the rows were drawn anew. This round read it and did not run it, since a built-app file is the orchestrator's run (see *Not judged*). Finding 2 above is about its name alone.

```iadd
confirms: round-1#5
```
What holds: *Scope* items 3, 5 and 7 and the acceptance row of the records place name their cases. `approval-line.test.ts` *marks the proofer's place working with the note Round 1 …* stands at `:394`, the form's case at `:366`, and `daemon-word.test.ts#holdingShell` at `:1172`. The empty first row of *Judgments of the run* is gone, so the sixth dated row is the title's judgment that `pr.md:9` quotes (executed, `awk` over the table at `408d7b5b`).

What matched: `871fdd17` changes only the opening comment of `work-item-form.test.ts`. That comment now names the field drawn again at the daemon's lists and the kept scroll, which the file's cases at `:366` and `:588` hold (read). The stand-in for `gh` of `daemon-work-items.test.ts#issueGh` gains `hold`, which notes its id and runs `exec sleep 60`, a process the group's SIGTERM ends. Its case asserts the close's time below 5 s, the read's process gone and no worktree made (`daemon-work-items.test.ts:660-672`, read; executed in the run above).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The built-app case of the kept scroll, and the whole of `work-item-form.test.ts` after the fix pass. The fix pass's account says the file passed whole with 20 cases, and this round did not run it | `apps/desktop/test/work-item-form.test.ts:588` | the orchestrator's built-app run in the broad gate |
| Whether Electron 45.3.3's Node 24 ends an `execFile` on its `signal` as Node 22.14.0 did in this round's probe | `apps/desktop/src/daemon/machine.ts:63` | finding 1's case, once it runs in the suite's Electron |
| The suite, the repository-wide typecheck and the built-app layer at `408d7b5b`. `gaps.md` *Not verified* labels them `unverified` for the orchestrator | the branch at `408d7b5b` | the orchestrator's broad run, then the inspector |

## Probes

| Command | Result |
|---|---|
| `node test_tmp_du_signal.cjs` over the worktree's `node_modules`, once, under the lock and `caffeinate -s -i` | a `du` aborted after 50 ms resolved at 79 ms with empty `stdout`. A signal that had already fired resolved with empty `stdout` and no throw. A read with no signal printed a size |
| `node test_tmp_du_exit.cjs` over the same folder, once, under the lock | callback at 53 ms with `AbortError`; the `du` exited by SIGTERM at 53 ms; `pgrep` found no `du` of the worktree after |
| `node scripts/test-in-electron.mjs test/machine.test.ts test/issues.test.ts test/daemon.test.ts test/daemon-work-items.test.ts -t` with the names of the four new cases and the old measure case, once, under the lock and `caffeinate -s -i` | 4 files, 5 cases passed, 370 skipped, 1.4 s |
| round 1's searches of findings 2 and 3, again at `408d7b5b` | as the confirmations of round-1#2 and round-1#3 say |
