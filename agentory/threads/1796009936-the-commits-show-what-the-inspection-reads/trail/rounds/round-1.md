# Review round 1: 1796009936-the-commits-show-what-the-inspection-reads

```iadd
target: d3678546 against origin/release/v0.3.0
```

A finding round over the whole branch, `origin/release/v0.3.0` at `60b54542` to `d3678546`, with no merge of the base in the range. No earlier round stands, so no coordinate or verdict is carried from one. The round read both issues (`gh issue view 426` and `gh issue view 442`, executed: neither holds a comment), `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `frame/keep-1.txt`, `gaps.md`, `changelog.md`, `pr.md` and the three phase records whole at the target, and every hunk of the code and test diff. `agentory/parity.json` is not declared. `Commit and pull request language` is English, so no `pr.<lang>.md` is owed.

Carried from the phase records and not re-established: the phase-boundary runs of the `logic`, `process` and `pty` files (`trail/phases/phase-2.md:55` to `:66`, `trail/phases/phase-3.md:36` to `:41`), the mutation runs, and the typecheck of the changed files. They were not run again because the code under `apps/desktop/src` changed after `35f9db52` only in two comments (`git diff --stat 35f9db52 HEAD -- apps/desktop/src`, executed: `daemon.ts` 2 lines, `shared.ts` 5 lines, both comment text). Re-run this round: phase 1's keep command (*Probes*).

## Findings

### 1. `commitsNamed` writes git's input with no error listener, so a git that exits before it reads that input stops the daemon

```iadd
severity: should
location: `apps/desktop/src/daemon/worktrees.ts:1467`, `apps/desktop/test/worktrees.test.ts:1741-1762`
evidence: executed `node test_tmp_stdin.mjs` under the round's scratch directory (*Probes*); read `apps/desktop/src/daemon/worktrees.ts:1458-1476`, `apps/desktop/src/daemon/worktree-setup.ts:50-66`, `apps/desktop/src/daemon/stop-record.ts:54-59`
```

Why it matters: phase 2 claimed that `commitsNamed` "throws git's words where git fails" (`trail/phases/phase-2.md:9`, and the docstring at `apps/desktop/src/daemon/worktrees.ts:1455`). `apps/desktop/src/daemon/worktrees.ts:1467` calls `child.stdin?.end(...)` and puts no `error` listener on `child.stdin`. Where git exits before it has read all of its input, the write fails with `EPIPE` on the stdin stream. With no listener, Node raises that as an uncaught exception, so it never reaches the promise's `reject`. The daemon records an uncaught exception as its stop (`apps/desktop/src/daemon/stop-record.ts:58-59`, `uncaughtExceptionMonitor`), and `Daemon#marksOf`'s `try` does not catch it, because the throw happens outside the awaited promise.

The probe copied the call exactly: `execFile` of `git cat-file --batch-check=...`, then `child.stdin?.end(input)`. In a folder that is not a repository it printed `UNCAUGHT EPIPE write EPIPE` for 1 MB of input, and nothing for one name. So the defect needs two things together: a git that refuses the folder before it reads, such as a worktree whose `.git` points at a pruned directory, and input larger than the pipe's buffer, 16 KiB to 64 KiB on macOS, which is about 330 to 1300 names of 50 bytes. That reach is narrow. The repository already guards the same write for this reason. `worktree-setup.ts#gitWith` holds `child.stdin.on("error", () => {});` under the comment "A git that exits before it read all of its input closes the pipe, and the write's error is its exit's to tell" (`apps/desktop/src/daemon/worktree-setup.ts:62-63`). The new function leaves that guard out. A search for the other writers of a child's standard input under `apps/desktop/src/daemon` (`grep -rn "stdin" apps/desktop/src/daemon/*.ts`, executed) lists `gate.ts:43`, which ends stdin with no data, `worktree-setup.ts:63-64`, which is guarded, and this line. That search is a sample, since a write through another name escapes it.

The fix, with the case that pins it. The case's folder must stand outside every repository: the system's temporary folder on macOS does. Without the guard, the case's own `expect` passes but vitest fails the run on the unhandled `EPIPE` error that it attributes to this file. That is how the case shows red.

```ts
// apps/desktop/src/daemon/worktrees.ts, in commitsNamed
    // A git that exits before it read all of its input closes the pipe, and the write's error is its exit's to tell (`worktree-setup.ts#gitWith`).
    child.stdin?.on("error", () => {});
    child.stdin?.end(asked.map((name) => `${name}^{commit}\n`).join(""));

// apps/desktop/test/worktrees.test.ts, after the case of commitsNamed
  it("throws git's words where git refuses the folder before it reads the names, and more names than a pipe holds stop nothing", async () => {
    const folder = mkdtempSync(join(tmpdir(), "owlery-no-repository-"));
    const names = Array.from({ length: 4000 }, (_, at) => at.toString(16).padStart(40, "0"));
    try {
      await expect(commitsNamed(folder, names)).rejects.toThrow("not a git repository");
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  });
```

```iadd
verdict: fixed ab77de91
answer: `commitsNamed` puts the listener `worktree-setup.ts#gitWith` puts on the child's standard input before it ends that input, under the same comment, so a write to a git that exited is its exit's to tell and the promise rejects with git's words. The case the round gives is added after the case of `commitsNamed` in `test/worktrees.test.ts`; without the listener it ran red on vitest's unhandled `Error: write EPIPE` with its own `expect` green, and with it `node scripts/test-in-electron.mjs test/worktrees.test.ts` passed 128 of 128. `agentic mutate` with the listener's line removed read `red` on the same error. The other writers the round's search lists, `gate.ts:43` and `worktree-setup.ts:63-64`, needed no change.
```

### 2. The closing memo and the frame name the built-app cases by the line numbers of the base, which the build moved

```iadd
severity: should
location: `agentory/threads/1796009936-the-commits-show-what-the-inspection-reads/gaps.md:7`, `agentory/threads/1796009936-the-commits-show-what-the-inspection-reads/frame/design.md:48`, `agentory/threads/1796009936-the-commits-show-what-the-inspection-reads/frame/design.md:59`, `agentory/threads/1796009936-the-commits-show-what-the-inspection-reads/frame/design.md:79-80`, `agentory/threads/1796009936-the-commits-show-what-the-inspection-reads/frame/design.md:85`
evidence: executed `git grep -n -E ':(224|264|307|331)([^0-9]|$)' HEAD -- agentory/threads/1796009936-the-commits-show-what-the-inspection-reads`; executed `git grep -n "^  it(" <commit> -- apps/desktop/test/approval-line.test.ts` at `0fb4bbaa`, `ef3b0cbd` and `HEAD`
```

Why it matters: `gaps.md:7` tells the orchestrator which built-app cases to run, and `gaps.md:8` which to show red: "the review route's at `:224` and the direct route's at `:264`". Those are the cases' lines at the base, `0fb4bbaa`. At `ef3b0cbd`, the commit that wrote the row, they already stood at `:225` and `:275`. At the target they stand at `:238` and `:288`, and the cleared and lapsed cases at `:344` and `:375`, not `:307` and `:331`. At the target, `:224` falls in the body of the case "keeps the section and each place within its column", and `:264` and `:307` fall inside other cases. A reader who opens the coordinate, or runs vitest's `file:line` filter on it, reaches the wrong case. The memo is the build's present-tense account, so its row reads against the target. The same coordinates stand in sentences of `frame/design.md` that say what the work does, and those also read against the target: *Scope* items 6 and 14 (`:48`, `:59`) and the *Verifiable how* cells of scenarios 1, 2 and 7 (`:79`, `:80`, `:85`). The folds after each phase left them as they were.

The search above printed nine lines. This finding covers six of them. The other three are dated, so they stay: `frame/plan.md:61` gives #410's lines in a section read on 2026-11-30, and `trail/phases/phase-1.md:5` and `:13` say what matched and what the case did at the phase's start. The view-test lines in *Scope* item 6 (`view.test.ts:1785` and the others) and the rows of `## Removes` name the pins as they stood before the work removed them, as *Removes* says, and they stay too. The search reads line numbers only, so a case named another way escapes it.

A title does not move when lines are added above it, so the fix names each case by the words its title opens with:

```text
gaps.md:7
  from: the two cases the phase changed, the review route's at `:224` and the direct route's at `:264`, ran neither red nor green
  to:   the two cases the phase changed, the review route's, whose title opens "draws, for a work item whose committed routing takes no inspection", and the direct route's, whose title opens "draws no approval section in the view or in the preview of a work item created on the direct route", ran neither red nor green

frame/design.md:48 (Scope item 6)
  from: `test/approval-line.test.ts`'s case of a work item created on the direct route (`:264`)
  to:   `test/approval-line.test.ts`'s case of a work item created on the direct route, whose title opens "draws no approval section in the view or in the preview"
  from: Its case of a committed routing that takes no inspection (`:224`)
  to:   Its case of a committed routing that takes no inspection, whose title opens "draws, for a work item whose committed routing takes no inspection",

frame/design.md:59 (Scope item 14)
  from: `test/approval-line.test.ts`'s cleared and lapsed cases (`:307` and `:331`)
  to:   `test/approval-line.test.ts`'s cleared and lapsed cases, whose titles open "lights the inspection where the inspection holds" and "parts the inspection in two once a commit lands after it",

frame/design.md:79 (scenario 1), :80 (scenario 2), :85 (scenario 7)
  from: `test/approval-line.test.ts`, the case at `:264` (*Scope* item 6)
  to:   `test/approval-line.test.ts`, the direct route's case (*Scope* item 6)
  from: `test/approval-line.test.ts`, the case at `:224`
  to:   `test/approval-line.test.ts`, the review route's case (*Scope* item 6)
  from: `test/approval-line.test.ts`, the cases at `:307` and `:331`
  to:   `test/approval-line.test.ts`, the cleared and the lapsed cases (*Scope* item 14)
```

```iadd
verdict: fixed cced86eb
answer: `gaps.md`'s phase 1 row names the review route's case and the direct route's case by the words their titles open with, as the round's text gives them, and the row under it says "those two cases" and so names none by line. The frame's lines of the same finding are the framer's fold, `1e768926`, which this pass did not write. The finding's search, `git grep -n -E ':(224|264|307|331)([^0-9]|$)' HEAD -- agentory/threads/1796009936-the-commits-show-what-the-inspection-reads`, run again at `b84d3ed2`, prints `frame/plan.md:61` and `trail/phases/phase-1.md:5` and `:13`, which the round says stand as dated, and this record's own lines, which quote the old coordinates; it prints no line of `gaps.md` or `frame/design.md`.
```

## Confirmations

What matched: #442's cause and fix. `apps/desktop/src/renderer/view.ts:710-715` (`untakenSays`) gives the route's words only where the work item holds no inspection and its route's row of `ROUTE_PLACES` (`view.ts:609-615`) holds no inspector: `REVIEW_ROUTE_LINE` and `DIRECT_ROUTE_LINE` before `reviewed`, and `reviewedLine`'s words once it is set. `inspectionShown` (`view.ts:730-731`) gives the state `untaken` from those words. Every caller of `markPlace`, `drawMark`, `backParts` and `inspectionShown` passes them (`git grep -n "inspectionShown(\|markPlace(\|drawMark(\|backParts(" -- apps/desktop/src`, executed). The lines are `list.ts:128-129` and `:190`, `summary.ts:74`, `shared.ts:374` and `:603`, and `work-item-view.ts:1220-1221` and `:1533`. The place made before a work item, the verdict mark's place and `byRecords` pass null or hold an inspection. Read against *Scope* items 1 to 4.

What matched: the form `untaken` in `apps/desktop/src/renderer/index.html:153-155`. A line's place gets no ground and no edge and keeps its size from `.mark` (`:135`). The drawn place takes `display: none`, and no theme styles the place on its own: `grep -rln "data-inspection" apps/desktop/src` (executed) lists `index.html` and `shared.ts` alone. The foot's line under the head now takes `shown.why` alone (`work-item-view.ts:1224`), and `reviewedSays` is gone: phase 1's keep command printed nothing at the target (*Probes*). The sheet's draw key holds the route's words (`work-item-view.ts:1528-1529`), as `trail/phases/phase-1.md:11` claims.

What matched: #426's reading. `inspection-sheet-records.ts#commitMarks` (`apps/desktop/src/daemon/inspection-sheet-records.ts:154-174`) reads the round records the lowest first (`roundFiles`, `:36-42`), the gate through `lastRun` and the verdict through `lastVerdict`, each null where its reader refuses a line (`chain-records.ts:37-47`). It takes the lapse from `lapsedByOf`, which `backRecords` also calls (`:133`), so the sheet and the commits name one commit. `inspection-state.ts#inspectionAt` (`:76-80`) reads the same newest verdict through `lastVerdict`, so the verdict's mark and the work item's inspection never read two blocks. `worktrees.ts#commitsNamed` (`:1458-1476`) asks each name once, skips an empty name and one with a line's end, and reads `missing` and `ambiguous` as none. `Daemon#readBranch` (`daemon.ts:6088-6090`) reads the marks after the inspection at the same head, and `#marksOf` (`:6141-6149`) finds the directory as `inspection-state.ts#workItemInspection` does (`:108`). `#workItemOf` (`:3698`) sends `commitMarks` only where the reading holds a mark. `last-look.ts#lookOf` (`:170`) names its fields and keeps no `commitMarks`. Read against *Scope* items 7 to 9 and *Data & interfaces*.

What matched: the commits' marks. `view.ts#commitLineMarks` (`:2462-2475`) matches a mark to a row where the whole commit starts with the row's `%h`. Git's short name is unique among the repository's objects, so no mark lands on another row. It gives the order rounds, gate, verdict, lapse, joins the rounds with `inspection-sheet.ts#joined`, and puts the place on the verdict's mark only where `workItem.inspection` names that commit. `shared.ts#commitTail` (`:313-326`) draws each mark as `role="img"` with its whole words as `aria-label` and `title`. The CSS at `index.html:222-227` and `:518` gives the inks, the 600 weight and the wrap that *Scope* item 11 and the row *A row of a list of records* of `docs/design.md` state. The `docs/design.md` and `docs/design.ko.md` edits say the same in both editions (word diff, executed).

What matched: the records against the target. Every quote in `pr.md` stands at its coordinate. Each `from:` of `## Rule changes` stands in the policy root (`git grep -F` of each, executed). No other unsettled design changes the same sentences or the same `check:` line (`git grep -n -F` of each section's heading and of the `check:` line over `agentory/threads/*/frame/design.md`, executed). The sentences of `changelog.md` match the code. The phase records' claims of where things stand match the target: `chain-run.ts:673-686`, the 33 views and 198 shots of `test/screenshots.ts#VIEWS` and `test/screenshots.test.ts:612-615`, and the run's refusal of two shots with the same bytes at `test/screenshots.test.ts:1541-1542`. The bullet of `CLAUDE.md` that *Grounding* cites stands at `CLAUDE.md:20` on the branch (executed).

What matched: the new cases against their groups. Each new case of `test/view.test.ts`, `test/inspection-sheet-records.test.ts`, `test/worktrees.test.ts` and `test/daemon-inbox.test.ts` covers a function or a field no earlier case read: `untakenSays`, the `untaken` branch of `inspectionShown`, the marks of `commitLines`, `commitMarks`, `commitsNamed`, and `WorkItem.commitMarks`. The test files declare no `TARGET`, so no pairs were listed. The `seen red` claims of the three phase records were read and not repeated.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The changed built-app cases, green and red (contract rule 15), which no run could start while the lid was closed (#496): the review route's and the direct route's cases of phase 1, and the cleared and lapsed cases' marks of phase 2, which this round read only | `apps/desktop/test/approval-line.test.ts:238`, `:288`, `:344`, `:375`; `gaps.md:7-8`, `:11-12` | the orchestrator, alone on the machine with the display on |
| `OWLERY_BACKGROUND=1 pnpm run test:app`, among it `test/work-item-form.test.ts:272`, which still expects "No inspection yet" for a work item made from the form's default route and which this round read and did not run | `gaps.md:9`, `:13`, `:19` | the orchestrator, alone on the machine with the display on |
| Whether the shots of the views `lapsed` and `commits` differ. The view `commits` scrolls the right column until the commits are its last thing. Where that column holds everything at the window's size, both scrolls move nothing, the two shots are the same bytes, and the run fails at its distinct-shots check. `trail/phases/phase-3.md:7` says the shots "should differ" (read, not run) | `apps/desktop/test/screenshots.test.ts:878-892`, `:1541-1542` | the orchestrator's screenshot run |
| The screenshot waits of phase 3, and every shot read against `docs/design.md` rows *The inspection's place* and *A row of a list of records*, among them how much of the preview's subject a commit with "Gate passed", the place and "Cleared" leaves (*Scope* item 17) | `gaps.md:16-18` | the orchestrator, then a later round that reads the shots |
| The whole suite, the repository's typecheck and the broad gate, which are `unverified` here (contract rule 2) | `agentory/config.json` *Broad gate* | the orchestrator, at the broad gate |

## Probes

| Command | Result |
|---|---|
| `node test_tmp_stdin.mjs` in `<scratchpad>/1796009936-the-commits-show-what-the-inspection-reads/round-1/`, under the machine's lock and `caffeinate -s -i`: `execFile` of `git cat-file --batch-check=%(objectname) %(objecttype)`, then `child.stdin?.end(input)` as `commitsNamed` writes it, in a missing folder and in a folder that is not a repository | A missing folder rejected with `spawn git ENOENT`. A folder that is no repository, with one name, rejected with git's "not a git repository". The same folder with 1 MB of names also rejected, and printed `UNCAUGHT EPIPE write EPIPE` from the process's `uncaughtException` listener. Exit 0 |
| `git grep --no-color --no-line-number -P '\breviewedSays\b' -- . ':!agentory/threads/1796009936-the-commits-show-what-the-inspection-reads' \| LC_ALL=C sort \| diff - agentory/threads/1796009936-the-commits-show-what-the-inspection-reads/frame/keep-1.txt` in the branch worktree at `d3678546` | Printed nothing, exit 0 |
