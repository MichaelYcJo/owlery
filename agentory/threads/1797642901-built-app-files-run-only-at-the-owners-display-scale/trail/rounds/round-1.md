# Review round 1: 1797642901-built-app-files-run-only-at-the-owners-display-scale

```aicd
target: 3a6b01187 against origin/release/v0.11.0
```

This is the work item's first round, so no fact is carried from an earlier round: each fact below was read or run at the target. No `agentory/parity.json` is declared, so no parity comparison applies. The range holds one merge of the base, `3a6b01187`, which merged `ed6fa1044` without a resolution of its own (`git show --cc 3a6b01187` printed no combined diff). The round reviewed the branch's own change, `git diff origin/release/v0.11.0...HEAD`, against the tree as merged. In this record `<scratch>` stands for this round's scratch directory, and the round worked in the branch's worktree, which the prompt names, with each break restored through the `Edit` tool and `git status --porcelain` printing nothing after it.

## Findings

### 1. The testing document says every measurement's row names the scale it read, and the rows of `measure:editors` and `measure:launch` name none

```aicd
severity: should
kind: unforeseen defect
location: `docs/testing.md:231`, `docs/testing.ko.md:231`
evidence: executed `git grep -n -i 'devicePixelRatio\|scale' -- apps/desktop/test/editor-measurement.ts apps/desktop/test/editor-measurement.test.ts apps/desktop/test/launch.ts apps/desktop/test/launch.test.ts` (no line, exit 1); executed `git grep -n -F "a measurement's row names the scale"` and `git grep -n -F '배율이 적힙니다'`; read `apps/desktop/test/memory.ts:286`, `apps/desktop/test/memory.ts:367`, `apps/desktop/measurements/editor-component.md:229`, `apps/desktop/measurements/editor-component.md:284`
```

Why it matters: the rule's last sentence, "The measurement runs and the screenshot run take the scale too, and a measurement's row names the scale it read", is a policy sentence that a person or an agent acts on. The same paragraph tells a run that wants a display of two pixels to the point to set `OWLERY_TEST_SCALE=2`. A party that does so for `measure:editors` or `measure:launch` trusts that each row records the scale, and it does not. Only the memory measurement writes the scale into its row: `LAYOUT_READ` reads `window.devicePixelRatio` (`apps/desktop/test/memory.ts:367`), and the memory table prints `layout.scale` (`apps/desktop/test/memory.ts:286`). The editors measurement goes through `memory.ts#launch`, which reads the layout, but its tables print no scale, and the launch measurement reads no scale at all. The search above over those four files printed nothing. `apps/desktop/measurements/editor-component.md:229` says "The display's scale was not read in this run", and `:284` lists the display's scale among what that measurement did not read. So two of the three measurement runs that `frame/design.md` *Scope* item 2 names write rows a later reader cannot tell apart by scale.

The build copied the sentence word for word from `frame/design.md` `## Rule changes`, so the frame told the build to write it: finding 2 holds that coordinate. The searches on the sentence's words printed `docs/testing.md:231`, `docs/testing.ko.md:231` and the two `to` lines of `frame/design.md:98` and `:103`. A search on words is a sample: finding 2 lists the frame's other statements of the same fact, *Scope* item 2 and the `chosen` row of `frame/plan.md`, which say it in other words. This fix covers the two documents.

In `docs/testing.md:231`, replace the last sentence of the paragraph:

```markdown
The measurement runs and the screenshot run take the scale too. The memory measurement's row names the scale it read (`apps/desktop/test/memory.ts`).
```

In `docs/testing.ko.md:231`, replace the last sentence of the paragraph:

```markdown
측정 실행과 스크린샷 실행도 같은 배율을 따릅니다. 메모리 측정의 행에는 그 측정이 읽은 배율이 적힙니다 (`apps/desktop/test/memory.ts`).
```

```aicd
verdict: fixed 7b47d217c
answer: The last sentence of the rule's paragraph at `docs/testing.md:231` and `docs/testing.ko.md:231` now reads as the `to` of the correction row at `frame/plan.md` *Judgments of the run* (the row of 2026-12-19, committed at `13f62857e`) gives it: the measurement runs and the screenshot run take the scale, and only the memory measurement's row names the scale it read (`apps/desktop/test/memory.ts`); the paste-ready fix was read against that row and the code and applied as written. The evidence's commands run again at `7b47d217c`: the search for `devicePixelRatio` or `scale` over the editors' and the launch measurement's four files still prints no line, which the documents no longer contradict; `git grep -n -F "a measurement's row names the scale"` prints no document, only `frame/design.md:98`, which the correction row corrects, and this round record; `git grep -n -F '배율이 적힙니다'` prints `docs/testing.ko.md:231` in its new sentence, `frame/design.md:103`, which the same row corrects, the row itself at `frame/plan.md:45`, and this round record. The fix is prose alone and adds no unit, so it owes no mutation run, and `changelog.md` states nothing the fix changed. Runs at `7b47d217c`: `node scripts/documents-check.mjs` from the repository's top exit 0 ("The documents' leg passed: 8 documents, each with its Korean twin."); `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/page-scale.test.ts test/page-scale-setting.test.ts` in `apps/desktop` exit 0, 2 files and 7 cases passed. `agentory/config.json` declares no `Fast checks` key, so no run over the tree followed.
```

### 2. The frame says each measurement's row already records the scale, and the settle would write that sentence back into the testing document

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797642901-built-app-files-run-only-at-the-owners-display-scale/frame/design.md:59`, `agentory/threads/1797642901-built-app-files-run-only-at-the-owners-display-scale/frame/design.md:98`, `agentory/threads/1797642901-built-app-files-run-only-at-the-owners-display-scale/frame/design.md:103`, `agentory/threads/1797642901-built-app-files-run-only-at-the-owners-display-scale/frame/plan.md:22`
evidence: executed `git grep -n -F 'records the scale'`; executed `git grep -n -F "a measurement's row names the scale"` and `git grep -n -F '배율이 적힙니다'`; read `apps/desktop/measurements/editor-component.md:229`, `apps/desktop/test/memory.ts:286`
```

Why it matters: *Scope* item 2 (`frame/design.md:59`) says "A measurement then reads one scale whatever display is attached, and its row already records the scale (G10)". The `chosen` row of `frame/plan.md:22` says the same. Each `to` of `## Rule changes` (`frame/design.md:98`, `:103`) ends on "a measurement's row names the scale it read". Finding 1 shows that only the memory measurement's row does. The `to` lines are what the settle reads and writes into `docs/testing.md` and its Korean edition, so a settle that reads them as they stand writes the wrong sentence back after finding 1's fix. *Scope* item 2 is what the inspector and a later framer read for what the work does. The fact comes from G10, which says the rows of `apps/desktop/measurements/editor-component.md` "name the scale each one ran at". At the commit the framer read, that file says at `:229` that the scale was not read. The searches above printed the four lines this finding locates; a search on words is a sample, and the sentences of G10 are Grounding dated to the framer's commit, which the row below corrects as a statement the work concludes on.

A correction row for `frame/plan.md` *Judgments of the run*, in the form the orchestrator writes:

```markdown
| 2026-12-19 | Which frame statement this corrects: `frame/design.md` *Scope* item 2, "its row already records the scale (G10)", the `chosen` row of `frame/plan.md` *Alternatives considered* that says the same, G10's sentence that the rows of `measurements/editor-component.md` name their scale, and the last sentence of each `to` of `## Rule changes`. The frame now states: the memory measurement's row names the scale it read (`apps/desktop/test/memory.ts`); the rows of `measure:editors` and `measure:launch` record no scale; the last sentence of each `to` reads "The measurement runs and the screenshot run take the scale too. The memory measurement's row names the scale it read (`apps/desktop/test/memory.ts`)." and "측정 실행과 스크린샷 실행도 같은 배율을 따릅니다. 메모리 측정의 행에는 그 측정이 읽은 배율이 적힙니다 (`apps/desktop/test/memory.ts`)." | Round 1 finding 2: `apps/desktop/test/editor-measurement.ts` and `apps/desktop/test/launch.ts` print no scale, and `measurements/editor-component.md:229` says the scale was not read. | `docs/testing.md` *`check` on GitHub* |
```


```aicd
verdict: fixed 13f62857e
location: `agentory/threads/1797642901-built-app-files-run-only-at-the-owners-display-scale/frame/plan.md`
answer: The finding holds. `frame/plan.md` *Judgments of the run* carries the round's paste-ready correction row of *Scope* item 2, the two `to` lines of `## Rule changes` and the `chosen` row, so the frame no longer states that every measurement's row records its scale. The change is to the work item's records alone.
```

## Confirmations

What matched: the change does what issue #1445 asks, and more, as `frame/questions.md` Q1 lays open. The issue's first *Done when* item asks that a run of one built-app file can start the app at one pixel to the point by a variable `BuiltApp.start` reads. Every start now passes `--force-device-scale-factor` with the scale `scaleOf` reads (`apps/desktop/test/built-app.ts:439`, `:474`), 1 where `OWLERY_TEST_SCALE` is absent or empty (`apps/desktop/test/page-scale.ts:31-37`), read. The second item names *The runs of a work item* and a rule for when a phase runs its changed file at that scale. With one scale on every start no phase owes such a run, and the rule stands in *`check` on GitHub* (`docs/testing.md:231`), as `## Rule changes` places it. Whether the owner takes that widening is Q1's, and `## Not judged` names it. The measurement the issue asks for before the rule is written is G6. The round spot-checked two of its runs with `gh api …/actions/runs/<id>/attempts/<n>/jobs`: run 49974034950 failed its `app` job in attempts 1 and 2, and run 50385427459 failed it in attempts 2 and 4 and cancelled it in 1 and 3, as G6 and G7 say, executed.

What matched: what worked before still works. `BuiltApp.launch` is the one place the suite starts the app: `grep -rn 'remote-debugging-port\|user-data-dir'` over `apps/desktop/test`, `apps/desktop/scripts` and `scripts` printed the start's own argument line and the listing fixture of `memory-measurement.test.ts`, executed. The switch stands after `APP_DIR`, as the existing `--remote-debugging-port` does, and the app's main process reads no `process.argv` that the new switch would shift (`grep -rn 'process.argv' apps/desktop/src` printed only the daemon's scripts), executed. The scale is read before the user data folder is made (`apps/desktop/test/built-app.ts:439`), so a refused value leaves no folder and no process, read. The launcher passes the run's environment through to vitest (`apps/desktop/scripts/test-in-electron.mjs:89`), so the variable reaches `scaleOf`, read. U4 holds as H1 states it: the scale is read from the run's own `process.env` and passed on that start's own command line, read. The screenshot run clips each shot at `1 / devicePixelRatio` (`apps/desktop/test/screenshots.test.ts:296-299`), so a shot keeps the window's size in pixels at any scale, read.

What matched: the tests protect the change. The diff touches one seam, `BuiltApp.launch`'s call of `page-scale.ts#scaleOf` and its pass of `scaleSwitch` into the start's arguments. The round broke each side once (`## Probes`): with the switch taken out, the case of U2 failed reading `ratio: 1`; with `scaleOf` given an empty environment, the case of U2 and the refusal's case failed. The case of U1 passed under both breaks, since this Mac's display stands at one pixel to the point (`system_profiler SPDisplaysDataType` printed `UI Looks like: 1920 x 1080`), as U1's row says. The breaks agree with the phase record's mutation claim for the same two units.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0` named no file: it printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base, executed. `apps/desktop/test/built-app.ts` holds 785 lines (`wc -l`). No `One subject:` line is owed.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0` printed four lines, executed, judged here:

- `paired bodies 28 tokens`, a group holding `apps/desktop/test/page-scale-setting.test.ts:29` with seven cases of other files: the case stands. Its body shares only the shape of two `expect(f(x)).toBe(y)` lines with the others, and it holds `scaleSwitch`'s text, which no other case of the group calls. The phase's mutant that made the switch a fixed `1` failed it.
- `paired bodies 34 tokens`, `apps/desktop/test/page-scale.test.ts:44` and `:59`: both cases stand. They hold two facts: the first reads the default scale of an app started with the variable absent (U1), the second the scale the variable names (U2). The round's break that removed the switch failed the second and not the first on this display, and the phase's mutant of the default to 2 failed the first and not the second, so neither covers the other.
- `unreached export apps/desktop/test/page-scale.ts:20 DEFAULT_SCALE`: the export no other file imports stands as no defect. It names the default that `scaleOf` returns and that the module's comment describes, and it changes no run. Dropping the `export` word is the module author's choice and no finding.
- `unreached file apps/desktop/test/page-scale-setting.test.ts`: the file stands. Its imports reach only `apps/desktop/test/page-scale.ts`, a helper of the suite that `BuiltApp.launch` calls on every start, so its subject stands in the tree, a run the repository makes runs it (layer `logic`), and its cases fail under the phase's nine mutants of that helper, as the slowed page's helper is held by `slowed-page-setting.test.ts` (`frame/design.md` G9).

`page-scale.test.ts` starts the app it reads and sends it no act: each group reads `devicePixelRatio` and the window's size after `BuiltApp.start` has seen the page at the window's size, and the refusal's group awaits the start's own rejection. So `skills/code-review/when-a-case-acts.md` gives it no reading of when it acts, read.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the typecheck and the repository-wide lint at the target. The crafter's hand-back leaves them to the broad gate, and the suite stays `unverified` here. | the target as a whole | the orchestrator, by its broad run |
| U6: the cases of U1 and U2 on the hosted runner's display of 1024 by 768. The row of `gaps.md` `## Not verified` names the orchestrator and the bound of 45 minutes, as the phase's *Verified by* cell gives them. | `agentory/threads/1797642901-built-app-files-run-only-at-the-owners-display-scale/gaps.md` | the orchestrator, through the draft pull request into `main` |
| Whether the owner takes the frame's widening, one scale on every start with no extra run, in place of the issue's design of a variable and a rule in *The runs of a work item* that has a phase run its changed built-app files once more. Q1 is open with a person, and the build took its default. | `agentory/threads/1797642901-built-app-files-run-only-at-the-owners-display-scale/frame/questions.md` Q1 | a person, through the orchestrator |

## Probes

| Command | Result |
|---|---|
| In the worktree, `` `--user-data-dir=${userData}`, scaleSwitch(scale)]; `` made `` `--user-data-dir=${userData}`]; `` in `apps/desktop/test/built-app.ts` through the `Edit` tool, then from `apps/desktop`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/page-scale.test.ts >"<scratch>/break1.txt" 2>&1` | Exit 1. `draws its page at two pixels to the point` failed with `expected { ratio: 1, size: [ 1440, 900 ] } to deeply equal { ratio: 2, size: [ 1440, 900 ] }`; the other two cases passed: `Tests 1 failed | 2 passed (3)`. The line was restored and `git status --porcelain` printed nothing. |
| In the worktree, `const scale = scaleOf();` made `const scale = scaleOf({});` in `apps/desktop/test/built-app.ts` through the `Edit` tool, then the same command into `"<scratch>/break2.txt"` | Exit 1. `draws its page at two pixels to the point` failed reading `ratio: 1`, and `is not started, and the start's error names the variable and the value` failed with `promise resolved "BuiltApp{ …(9) }" instead of rejecting`; the first case passed: `Tests 2 failed | 1 passed (3)`. The line was restored, `git status --porcelain` printed nothing, and no process named `owlery-app-` stood after the run. |
| `gh api repos/<owner>/owlery/actions/runs/<run>/attempts/<n>/jobs --jq '<the app job's conclusion and times>'` for runs 49974034950 and 50385427459, attempts 1 to 4 | 49974034950: attempts 1 and 2 `failure`, no attempt 3 or 4. 50385427459: attempts 1 and 3 `cancelled` after 15 min 1 s, attempts 2 and 4 `failure`. |
