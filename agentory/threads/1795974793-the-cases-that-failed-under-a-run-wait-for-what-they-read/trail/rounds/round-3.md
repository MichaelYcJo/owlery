# Review round 3: 1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read

```iadd
target: 7f140159, fixes c367348f..7f140159
```

This is a verifying round over round 2's fix pass. The range holds three commits. `8fb36c1e` adds `apps/desktop/test/machine-du.test.ts`. `0179f6bf` renames one case of `apps/desktop/test/work-item-form.test.ts`. `7f140159` writes round 2's close blocks. No merge of the base stands in the range, and no source file under `apps/desktop/src` changes in it (`git diff --stat 408d7b5b 7f140159`, executed). No record of the work item outside `trail/rounds/` changes in it either.

The records were last read whole by round 1 and, for what round 1's fix pass changed, by round 2. That read is carried. The round searched them at `7f140159` for the facts this range touches: `SYSTEM.du`, `execFile`, `machine-du` and the old case name. `git grep` printed nothing outside `trail/rounds/` (executed). So no statement of the records needs a change for these fixes.

The fixes change nothing else. The new file is a test file of its own, and the rename changes a case name alone. `scripts/layers.mjs#layerOf` places a file by its first line, so no list of files had to gain the new one (read).

## Findings

## Confirmations

```iadd
confirms: round-2#1
```
What holds: `apps/desktop/test/machine-du.test.ts` opens with `// layer: process`. It reads a real folder through `readMachine({}, {})`, so the case runs `/usr/bin/du` through `machine.ts:63` itself. The case asserts two reads:

- a read with no signal gives the folder's size;
- a read whose signal had already fired gives `null`.

With `signal: ended` deleted from `machine.ts:63`, the second read would give the size, so the case pins the guard the finding names (read). The fix pass's run of that mutation was red with "expected 8 to be null"; that is its claim, read and not run again, since this round edits no file under review. The case passed under Electron's Node, under the lock and `caffeinate -s -i`: `|process| test/machine-du.test.ts (1 test)`, 1 passed (executed, `node scripts/test-in-electron.mjs test/machine-du.test.ts`). That answers round 2's *Not judged* row on Electron's Node, for a signal that fired before the read. The case does not time a `du` that is aborted part way through. Round 2's probe showed that on Node 22.14.0, and the finding asked for the case of a signal that had already fired.

```iadd
confirms: round-2#2
```
What holds: the case at `work-item-form.test.ts:588` now ends its name with "(issue #440)", and its body is unchanged (`git diff 408d7b5b 7f140159`, executed). Round 2's search prints other case names and comments that cite the round records of other work items: `work-item-form.test.ts:538` and `issues.test.ts:113` in case names, and comments at `view.test.ts:5749`, `role-bundle.test.ts:411` and `chain-judgments.test.ts:766`. This work item did not write them, and the close block leaves them to the orchestrator, so this round opens no finding for them. They face the same settle that round 2's finding 2 names.

The chain check refuses round 2's close of finding 1, because `8fb36c1e` touches no path on that finding's `location:` line. The line names `apps/desktop/src/daemon/machine.ts` and `apps/desktop/test/machine.test.ts`, and the fix changed `apps/desktop/test/machine-du.test.ts`. Round 2 put the new file in its prose and snippet but not on the `location:` line, which by `skills/code-review/SKILL.md` *The record* names the path the fix changes. The repair is one line in that close block: `` location: `apps/desktop/test/machine-du.test.ts` ``. That edit belongs to the fix pass or the orchestrator, since this round writes only its own record. The fix itself holds, as the confirmation above says.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The `location:` line that round 2's close of finding 1 lacks, which the chain check refuses at `trail/rounds/round-2.md:72` | `agentory/threads/1795974793-the-cases-that-failed-under-a-run-wait-for-what-they-read/trail/rounds/round-2.md:72` | the orchestrator, or a fix pass it resumes; the inspector reads the edit, which touches the records alone |
| The built-app file `work-item-form.test.ts` at its new case name. The fix pass's close says that it passed alone with 20 cases, and this round did not run it | `apps/desktop/test/work-item-form.test.ts:588` | the orchestrator's built-app run in the broad gate |
| The suite, the repository-wide typecheck and the built-app layer at `7f140159`. `gaps.md` *Not verified* labels them `unverified` for the orchestrator | the branch at `7f140159` | the orchestrator's broad run, then the inspector |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/machine-du.test.ts` in `apps/desktop`, once, under the lock and `caffeinate -s -i` | 1 file, 1 case passed, in the `process` project |
| `git grep -n -i -e "SYSTEM.du" -e "round 1, finding" -e "machine-du" -e "execFile"` over the work item's directory outside `trail/rounds/`, at `7f140159` | nothing |
