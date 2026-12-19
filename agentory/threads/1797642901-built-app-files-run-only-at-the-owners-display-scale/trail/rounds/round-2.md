# Review round 2: 1797642901-built-app-files-run-only-at-the-owners-display-scale

```aicd
target: 91be60fab, fixes 3a6b01187..91be60fab
```

This is a verifying round. It read round 1's record first, then the issue, `routing.md`, the fix diff and the merge, then the work item's records at the target. The range holds the branch's own commits `13f62857e`, `7b47d217c` and `f864bdaf0`, which `git log --no-merges -p 3a6b01187..91be60fab ^origin/release/v0.11.0` printed, and the merge `91be60fab` of `origin/release/v0.11.0` at `13a46341d`. `git show --cc 91be60fab` printed no combined diff, so the merge holds no resolution of its own. The merge brought in the daemon's release close and its cases, one paragraph each of `docs/aicd.md`, `docs/architecture.md` and their Korean editions, and another work item's records. It touches none of `apps/desktop/test/built-app.ts`, `apps/desktop/test/page-scale.ts`, the two `page-scale` case files and `docs/testing.md`, which `git diff --stat 3a6b01187 HEAD -- apps/` and the merge's own `--stat` show. The paragraphs it changed name the release's pull request into the default branch, which no sentence of this work's records states. So the merged tree contradicts no unit of this work and no sentence of its records, read. No `agentory/parity.json` is declared, so no parity comparison applies. In this record `<scratch>` stands for this round's scratch directory.

The fix diff is prose alone: two sentences of `docs/testing.md` and its Korean edition, one row of `frame/plan.md` and round 1's close blocks. So this round carried, and did not run again, round 1's two breaks of the seam between `BuiltApp.launch` and `page-scale.ts`, its reading of `BuiltApp.launch` as the suite's one start of the app, and the phase record's mutation claims for `page-scale.ts`. The code those stand on did not change since round 1's target.

## Findings

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the last sentence of the rule now reads "The measurement runs and the screenshot run take the scale too. The memory measurement's row names the scale it read (`apps/desktop/test/memory.ts`)." at `docs/testing.md:231`, and its Korean twin at `docs/testing.ko.md:231` says the same. Round 1's `evidence: executed` line, run again at the target: `git grep -n -i 'devicePixelRatio\|scale'` over `editor-measurement.ts`, `editor-measurement.test.ts`, `launch.ts` and `launch.test.ts` printed no line (exit 1), so those measurements still record no scale, and the documents no longer say they do. `git grep -n -F "a measurement's row names the scale"` and `git grep -n -F '배율이 적힙니다'` print no document but the corrected Korean sentence, only `frame/design.md:98` and `:103`, which the correction row corrects, the row itself and round 1's record. The memory measurement's table does print the page's scale: `apps/desktop/test/memory.ts:367` reads `window.devicePixelRatio` and `:286` writes `layout.scale` into each row, and `apps/desktop/package.json:21` runs `measure:memory` through `test/memory.test.ts`, read. The class of the fact's statements outside the records also holds: the docstring of `BuiltApp.launch` (`apps/desktop/test/built-app.ts:410-415`), the header of `apps/desktop/test/page-scale.ts` and `changelog.md` say that each start takes the scale, and none says that a measurement's row records it, read. A search on words is a sample, and this reading of each file that names the scale is the rest of the list. `node scripts/documents-check.mjs` from the repository's top exit 0, "The documents' leg passed: 8 documents, each with its Korean twin.", executed.

```aicd
confirms: round-1#2
```
What holds: `frame/plan.md:45` is a correction row, since its `Judgment` cell opens with `Which frame statement this corrects:`, as `skills/implement/SKILL.md` *Document layout* defines one. It names *Scope* item 2, the `chosen` row of `frame/plan.md:22`, G10's sentence and the last sentence of each `to` of `## Rule changes`, and states the fact the target holds: the memory measurement's row names its scale, and the rows of `measure:editors` and `measure:launch` record none. The two `to` sentences it gives match `docs/testing.md:231` and `docs/testing.ko.md:231` word for word, so a settle that reads the row writes what the documents already hold. One more sentence of the frame states the fact round 1 did not list: `frame/design.md:68` in *Scope*, Out, says the measurement documents under `apps/desktop/measurements/` each name their scale (G10). The row disagrees with it, since `apps/desktop/measurements/editor-component.md:229` belongs to `measure:editors`, so by the same paragraph of *Document layout* the row is the frame's statement there too, and the sentence gives no finding and no nit. The out-of-scope decision it supports, to leave the dated measurement documents as they stand, holds either way, read.

What matched: the change still does what issue #1445 asks, to the extent round 1 found. The fix diff changes no code. The issue's first *Done when* item is the variable `BuiltApp.start` reads, which `apps/desktop/test/built-app.ts:439` and `:474` still hold. The second item's rule stands in `docs/testing.md` *`check` on GitHub* at `:231`, and the fix changed only its last sentence, read. The widening of that ask remains Q1's, under `## Not judged`.

What matched: what worked before still works. The fix diff is prose, and the merge has no resolution and touches no file of this work, read from `git show --cc 91be60fab` and the diff's `--stat` above, executed.

What matched: the fix diff touches no seam that a break could test. It changes two sentences of the documents and the work item's records, and no unit the code calls, read from `git show 7b47d217c 13f62857e f864bdaf0`, executed. So it owes no break.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0` named no file, executed: it printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base. `apps/desktop/test/built-app.ts` holds 785 lines (`wc -l`). No `One subject:` line is owed.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0` printed the same four lines as at round 1's target, executed. None of the files they name changed since that target. Each is judged here:

- `paired bodies 28 tokens`, a group holding `apps/desktop/test/page-scale-setting.test.ts:29` with seven cases of other files: the case stands. It holds the text of `page-scale.ts#scaleSwitch`, which no other case of the group calls, and shares only the shape of two `expect(f(x)).toBe(y)` lines with them, read at `apps/desktop/test/page-scale-setting.test.ts:29-32`.
- `paired bodies 34 tokens`, `apps/desktop/test/page-scale.test.ts:44` and `:59`: both cases stand. The first reads the page of an app started with the variable absent (U1), the second the page of an app started with `OWLERY_TEST_SCALE=2` (U2). They differ in the group's variable and the ratio they expect, so neither holds the other's fact, read. Round 1's break that removed the switch failed the second and not the first on this display, which this round carried.
- `unreached export apps/desktop/test/page-scale.ts:20 DEFAULT_SCALE`: the export stands as no defect. `scaleOf` returns it at `:33`, and no other file imports it. It changes no run, and the `export` word is the module author's choice, read.
- `unreached file apps/desktop/test/page-scale-setting.test.ts`: the file stands. It imports only `apps/desktop/test/page-scale.ts`, the helper `BuiltApp.launch` calls on every start (`apps/desktop/test/built-app.ts:18`, `:439`). Its first line places it in the layer `logic`, which a run of the suite runs, as `slowed-page-setting.test.ts` holds the slowed page's helper (`frame/design.md` G9), read.

The fix diff adds and changes no case, so `skills/code-review/when-a-case-acts.md` gives it no reading.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the typecheck and the repository-wide lint at the target. No party of the review ran them, and the suite stays `unverified` here. | the target as a whole | the orchestrator, by its broad run |
| U6: the cases of U1 and U2 on the hosted runner's display of 1024 by 768. The row of `gaps.md` `## Not verified` names the orchestrator and the bound of 45 minutes, as the phase's *Verified by* cell gives them. The draft pull request into `main` that the prompt names runs it, and this round read none of its results. | `agentory/threads/1797642901-built-app-files-run-only-at-the-owners-display-scale/gaps.md` | the orchestrator, through the draft pull request into `main` |
| Whether the owner takes the frame's widening, one scale on every start with no extra run, in place of the issue's design of a variable and a rule in *The runs of a work item* that has a phase run its changed built-app files once more. Q1 is still `open` with a person at the target, and the build took its default. | `agentory/threads/1797642901-built-app-files-run-only-at-the-owners-display-scale/frame/questions.md` Q1 | a person, through the orchestrator |

## Probes

| Command | Result |
|---|---|
| `git grep -n -i 'devicePixelRatio\|scale' -- apps/desktop/test/editor-measurement.ts apps/desktop/test/editor-measurement.test.ts apps/desktop/test/launch.ts apps/desktop/test/launch.test.ts`, round 1's evidence, run again at the target | No line, exit 1. |
| `node scripts/documents-check.mjs >"<scratch>/docs.txt" 2>&1` from the repository's top | Exit 0: "The documents' leg passed: 8 documents, each with its Korean twin." |
