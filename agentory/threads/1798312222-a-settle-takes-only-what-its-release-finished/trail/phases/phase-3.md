# Phase 3: 1798312222-a-settle-takes-only-what-its-release-finished

## What this phase found

### Departures and gaps filled

- **A reader of its own reads the plan's table, `apps/desktop/src/daemon/plan-parts.ts#openPhases`, a row `left to the build`.** It takes the patterns and the cells of `apps/desktop/src/daemon/plan-record.ts`, whose `readPhases` refuses a plan it cannot order by, and it refuses none. Where a pipe in another cell is not escaped, the row holds more cells than the head, and the Status cell is counted from the row's end, where whoever closes a phase writes it. Counted from the start, such an open phase would read as closed and its directory would go. A row that ends before the Status column has an empty cell, as GitHub shows it. Judged against H2, whose question is whether that cell is empty.
- **The row's words** (`left to the build`): "a part of the work item is still to merge: phase 2 of frame/plan.md is open; the directory goes once that phase's Status cell names its commit or `deferred #<issue>`". It holds each fact H3 names.
- **The settle command names, of a closing memo, the open rows on a later part alone.** S22 asks for those rows, and no statement of the frame asks that command for the memo's other reasons, which the window's settle names. A plan or a memo that stands and cannot be opened stops the command with exit 2, as a `decisions.md` does, and a file that `HEAD` holds and the working tree lacks is read from `HEAD`, as a `decisions.md` is.
- **A directory whose plan and memo stand as an earlier release shipped them is left out with no file read.** It names a part now where it named one then, so H4 gives the same answer either way, and a file git cannot read there stops nothing.
- **A plan or a memo that an earlier release shipped, that has changed since and that git cannot read stops the reading with git's words, a gap of the frame.** H4 turns on it, and S6 has the readers throw where git refuses. The close then says those words and starts no settle.
- **A `frame` that is a link keeps the directory as a `frame/plan.md` that is one does, a gap of the frame.** A plan may stand behind it (S11).
- **The read of the judgment's own commit keeps a directory whose memo the settler rewrote into one that names a later part, a gap of the frame.** `apps/desktop/src/daemon/release-settle-judgment.ts#memosLeftUnread` takes a directory gone from that read for a memo left unread, and would have stopped the settle. So `readJudgmentTip` takes `unfinished`, which `apps/desktop/src/daemon/daemon-release-settle-judgment.ts` alone sets. The settler's prompt holds none such (S12).
- **The settle command's line on the release's work items says "and those that shipped before with a part still to merge and name none now".** The line of the base would be false in S13.
- **A pull request the list names beside a work item in parts is the one of its first part**, whose commit added its `routing.md`, as at the base.

### What each step decides by

The removal, the close, the judgment and the settle command take the row of a part from `plan-parts.ts` through `settle.ts`. The removal reads every directory with `readCommit`. The close and the judgment read with the same function and leave out what `shippedWhole` gives, and the judgment also leaves out each directory with `unfinished`. A directory the close waits for is one the removal takes out at the same commit, but for one it cannot read and the release branch's own work, as at the base.

### The runs

`apps/desktop/scripts/tests-reading.mjs` prints for the phase's paths the files of every layer. Those of the layers logic, process, daemon and pty ran in one command at `9203e718f`, which holds the merge of the base, with `TMPDIR` unset, and passed. The files of the layer app are row 3 of `gaps.md`. `pnpm run typecheck` passed at the same commit.

`release/next` met this work in `docs/roadmap.md` and `docs/roadmap.ko.md` alone, in the table of releases, which this phase does not change, and git resolved both.

### The cases shown able to fail

Each new case whose name holds #2010, seen red on the code before the phase, but for the one of `release-settle-judgment-git.test.ts` that opens "reads a memo the settler rewrote", which the second break of that module below holds. Each command ran in `apps/desktop`, and the paths were `src/daemon/settle.ts src/daemon/settle-removal.ts src/daemon/plan-parts.ts src/daemon/closing-memo.ts src/daemon/plan-record.ts src/daemon/release-settle-judgment-git.ts src/daemon/daemon-release-settle-judgment.ts`, written `<paths>` below. No test file but `plan-parts.test.ts` loads the new module, so each failed at an assertion.

```
agentic red --from e7161e935 --tests "node scripts/test-in-electron.mjs test/settle.test.ts test/settle-removal.test.ts --testNamePattern=2010" --timeout 3600 <paths>
agentic red: red (exit 1 with the paths as e7161e935 holds them, exit 0 at HEAD 7712bfae5; 1 of 7 paths did not stand at e7161e935, and 1 files of HEAD's were taken out; 25.4s)
```

```
agentic red --from e7161e935 --tests "node scripts/test-in-electron.mjs test/release-settle-judgment-git.test.ts --testNamePattern=2010" --timeout 3600 <paths>
agentic red: red (exit 1 with the paths as e7161e935 holds them, exit 0 at HEAD 7712bfae5; 1 of 7 paths did not stand at e7161e935, and 1 files of HEAD's were taken out; 15.0s)
```

```
agentic red --from e7161e935 --tests "node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts --testNamePattern=2010" --timeout 3600 <paths>
agentic red: red (exit 1 with the paths as e7161e935 holds them, exit 0 at HEAD 7712bfae5; 1 of 7 paths did not stand at e7161e935, and 1 files of HEAD's were taken out; 83.2s)
```

```
agentic red --from e7161e935 --tests "node scripts/test-in-electron.mjs test/daemon-release-settle-judgment.test.ts --testNamePattern=2010" --timeout 3600 <paths>
agentic red: red (exit 1 with the paths as e7161e935 holds them, exit 0 at HEAD 7712bfae5; 1 of 7 paths did not stand at e7161e935, and 1 files of HEAD's were taken out; 62.8s)
```

The breaks of `plan-parts.ts`: a plan that closes no phase, the row with no phase, the end of the section, a fence, a closed row of the memo and a row of another opening, and then, once the case on a plan with no table held a row with a pipe, the delimiter row, the missing column and the count from the row's end. The first command also held the last three, of which the first two survived the case as it stood.

```
agentic mutate src/daemon/plan-parts.ts --replace 'return phases.some(({ open }) => !open) ? ' 'return true ? ' --replace 'status + Math.max(0, cells.length - head.length)' 'status' --replace 'read && at > top + 1 && name !== ""' 'read && at > top + 1' --replace 'if (SECTION_END.test(live(at))) under = PHASES_HEADING.test(live(at));' 'under ||= PHASES_HEADING.test(live(at));' --replace 'const live = (index: number): string => (kinds[index] === "live" ? stripped(lines[index] ?? "") : "");' 'const live = (index: number): string => (kinds[index] === undefined ? "" : stripped(lines[index] ?? ""));' --replace ' && live(at + 1).startsWith("|") && cellsOf(live(at + 1)).every(({ text }) => DELIMITER.test(text))' '' --replace 'phase >= 0 && status >= 0 && ' '' --replace 'state === "open" && ' '' --replace ' && answererOpening(answerer)?.kind === "laterPart"' '' --tests "node scripts/test-in-electron.mjs test/plan-parts.test.ts --bail=1" --timeout 3600
agentic mutate: 9 mutants, 7 red, 2 SURVIVED, 0 with no verdict (28.0s)
```

```
agentic mutate src/daemon/plan-parts.ts --replace ' && live(at + 1).startsWith("|") && cellsOf(live(at + 1)).every(({ text }) => DELIMITER.test(text))' '' --replace 'phase >= 0 && status >= 0 && ' '' --replace 'status + Math.max(0, cells.length - head.length)' 'status' --tests "node scripts/test-in-electron.mjs test/plan-parts.test.ts --bail=1" --timeout 3600
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (7.7s)
```

The breaks of `settle.ts`, under `settle.test.ts`: every directory read however it shipped, none left out for having shipped whole, the plan or the memo of an earlier release not asked, a part under way listed, the plan or the memo that `HEAD` holds not read, a file in the place of `frame`, and a directory whose record alone is looked for in `HEAD`.

```
agentic mutate src/daemon/settle.ts --replace '  const entries = standing.filter(({ id }) => !shipped.some(({ ids, held }) => ids.has(id) && naming.every((file) => held.files[file].get(id) === head.files[file].get(id))));' '  const entries = standing;' --replace $'    if (shippedWhole(shipped, id, readBack)) continue;\n' '' --replace 'planKeeps(text(PLAN_PATH)) === null && ' '' --replace ' && laterPartRows(text(CLOSING_MEMO_FILE)).length === 0' '' --replace 'parts.length === 0 && !shippedWhole' '!shippedWhole' --replace 'inTree(PLAN_PATH) ?? atHead(id, PLAN_PATH)' 'inTree(PLAN_PATH)' --replace 'inTree(CLOSING_MEMO_FILE) ?? atHead(id, CLOSING_MEMO_FILE) ?? ""' 'inTree(CLOSING_MEMO_FILE) ?? ""' --replace ' || code === "ENOTDIR"' '' --replace '...READ_FILES.flatMap((file) => [...head.files[file].keys()])' '...head.files[RECORD_FILE].keys()' --tests "node scripts/test-in-electron.mjs test/settle.test.ts --bail=1 --testNamePattern=2010" --timeout 3600
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (177.0s)
```

Under `settle-removal.test.ts`, a `frame` that is a link and the plan's row, and under `release-settle-judgment-git.test.ts`, each way a part is named and the directories that go on from an earlier release:

```
agentic mutate src/daemon/settle.ts --replace ' || inside === FRAME_FOLDER' '' --replace 'readDecisionRecord(record))), ...plan]' 'readDecisionRecord(record)))]' --tests "node scripts/test-in-electron.mjs test/settle-removal.test.ts --bail=1 --testNamePattern=2010" --timeout 3600
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (12.1s)
```

```
agentic mutate src/daemon/settle.ts --replace 'unfinished: plan.length > 0 || laterPartRows(memoText ?? "").length > 0' 'unfinished: plan.length > 0' --replace 'unfinished: plan.length > 0 || laterPartRows(memoText ?? "").length > 0' 'unfinished: laterPartRows(memoText ?? "").length > 0' --replace $'    if (shipped.some(({ ids }) => ids.has(id))) continued.add(directory);\n' '' --tests "node scripts/test-in-electron.mjs test/release-settle-judgment-git.test.ts --bail=1 --testNamePattern=2010" --timeout 3600
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (14.8s)
```

The seams of the judgment: a part under way handed to the settler, the read of the judgment's commit without them, the place of a work item that goes on, and the daemon's call of that read:

```
agentic mutate src/daemon/release-settle-judgment-git.ts --replace ' && (unfinished || !each.unfinished)' '' --replace '(unfinished || !each.unfinished)' '!each.unfinished' --replace 'continued.has(directory) || ' '' --tests "node scripts/test-in-electron.mjs test/release-settle-judgment-git.test.ts --bail=1 --testNamePattern=2010" --timeout 3600
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (16.9s)
```

```
agentic mutate src/daemon/daemon-release-settle-judgment.ts --replace 'release.branch, true)' 'release.branch)' --tests "node scripts/test-in-electron.mjs test/daemon-release-settle-judgment.test.ts --bail=1 --testNamePattern=2010" --timeout 3600
red: the cases failed against the mutation (exit 1) (42.4s)
```

Cases that drive another program:

- `apps/desktop/test/daemon-release-settle.test.ts` "keeps the directory of a work item with a part still to merge in the settle's commit": the reads of the settle's branch and of the pull request's body stand on the daemon having opened that pull request, shown reached by `run.release`, which waits under the suite's bound for the close's sentence that names it; the merge the case then makes stands on the same, and the reads after it on the release's own pull request being open, shown reached by `run.release` waiting for the state `closing` with a sentence
- `apps/desktop/test/daemon-release-settle-judgment.test.ts` "hands the settler no work item with a part still to merge": the reads of the settler's prompt, of the settle's branch and of the body stand on the settler's session having ended and the settle's pull request being open, shown reached by `run.release` waiting for the close's sentence that names that pull request
- none in `apps/desktop/test/settle.test.ts`, `apps/desktop/test/settle-removal.test.ts`, `apps/desktop/test/release-settle-judgment-git.test.ts`: git run to its end by the case or by the function it calls; `apps/desktop/test/plan-parts.test.ts`, `apps/desktop/test/part-records.ts`: values
