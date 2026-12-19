# Review round 1: 1797642904-a-broad-gates-record-does-not-say-which-files-it-skipped

```aicd
target: f8f4f76c7 against origin/release/v0.11.0
```

This is the work item's first round, so it carries no fact from an earlier round. Each verdict below was reached at the target. In the probe commands, `<clone>` stands for a `git clone --no-local` of the branch at the target in this round's scratch directory, outside the repository, with the worktree's `node_modules` folders copied in.

## Findings

### 1. The inspector's new rule for the line of the skipped files is held by no case, so a later edit can drop it and every check still passes

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/role-bundle/agents/inspector.md:283`, `apps/desktop/test/role-bundle-review.test.ts:163`, `docs/aicd.md:171`, `docs/aicd.ko.md:171`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle-review.test.ts test/chain-prompts.test.ts` from `<clone>/apps/desktop`, with the four lines `apps/desktop/role-bundle/agents/inspector.md:283-287` that the diff added taken out (2 files, 70 cases passed, exit 0); executed `git grep -n -F "The run at" -- apps/desktop/test` and `git grep -n -F "skipped whole" -- apps/desktop/test` at the target, which name only `chain-gate.test.ts`, `gate-course.test.ts`, `gate-reruns.test.ts`, `repository-gate.test.ts`, `test-failures-record.test.ts` and `test-failures.test.ts`, none of which reads the inspector's definition or `docs/aicd.md`; read `apps/desktop/test/role-bundle-review.test.ts:163-178`
```

Why it matters: the correction row of 2026-12-19 in `frame/plan.md` *Judgments of the run* brings into scope a change of what the inspector does. A line that opens `The run at` is no note of a file the gate passed over, and gives no `withheld` reason whatever the diff reaches. `4ac6ae051` writes that rule at `apps/desktop/role-bundle/agents/inspector.md:283-287`, at `docs/aicd.md:171` and at `docs/aicd.ko.md:171`. The inspector acts on the sentence at its step. Without it, the daemon's chain places the line above every passing gate's run block. An inspector could then read the line as a note naming files the gate passed over, and withhold on every work item whose diff reaches a skipped file's code. No later gate would lift that reason, since every gate skips the same files (`trail/phases/phase-1.md` *What this phase found*, the gap it names).

The repository pins each sentence of this paragraph of the inspector's definition in `apps/desktop/test/role-bundle-review.test.ts:163-178`, the case that opens "tells the inspector what a note above a run block of the gate's record is". The new sentence stands in that paragraph, between two sentences the case pins, and the case does not name it. The paragraph's `check:` line in `docs/aicd.md`, `apps/desktop/test/chain-prompts.test.ts`, holds the prompt's naming of the rule and not this sentence. The probe took the four added lines out of the inspector's definition, and both files passed. Claimed in `trail/phases/phase-1.md`: "No case can hold a rule an inspector reads for meaning, so no case was written and none was shown red". In fact the case at `apps/desktop/test/role-bundle-review.test.ts:163` holds every other sentence of that same rule, so it can hold this one too.

The fix adds the sentence to the pinned list of that case, and names the issue in the case's title, as the title already names #700's work item. It is shown red by taking the sentence out of `apps/desktop/role-bundle/agents/inspector.md`, as contract rule 15 asks. The snippet covers the inspector's definition, which is what the inspector reads. The two editions of `docs/aicd.md` state the same rule as policy, and their paragraph's `check:` line does not name the role bundle's case. The fix pass decides whether that line gains `apps/desktop/test/role-bundle-review.test.ts`. That is a change of `docs/aicd.md` and `docs/aicd.ko.md`, so the orchestrator writes it into `frame/design.md` `## Rule changes` as it wrote the two operations on these texts. The search on `The run at` and `skipped whole` is a sample, since a statement of the rule in other words escapes it.

```ts
// apps/desktop/test/role-bundle-review.test.ts, in the case at line 163, whose title gains ", and the line of the test files a run skipped whole is a row and no reason whatever the diff reaches (#1140)" before " (S1 of #700's third work item)"
      "Where the diff reaches neither, the note is a row and no reason.",
      "The line of the test files a run skipped whole, which opens `The run at`, names no file the gate passed over: it is the run's account of what it did not run, since a skipped file runs only under its script and every later gate skips it too. It is a row and no reason, whatever the diff reaches.",
      "Owlery's sentence about an earlier run names no file, so it is a row and no reason by itself.",
```

## Confirmations

What matched: whether the change does what issue #1140 asks. The first *Done when* item asks that each run name the files the suite skipped whole, with the variable that runs each. The reporter now writes the `skipped` list (`apps/desktop/scripts/test-failures.mjs:80-97`). `scripts/gate-course.mjs:486` writes the line of `scripts/gate-skipped.mjs` below each run line, for the first run at `:526` and `:532` and the second run at `:548`. Each file is named with each script that runs it and that script's assignments. The issue says the variable is "read from the file's guard", and the build reads it from the scripts of `apps/desktop/package.json` instead. The issue's own text says each such file "runs only under its own script's variable". The guards of `apps/desktop/test/editor-measurement.test.ts` and `apps/desktop/test/editor-typed.test.ts` call a function and name no variable (read at `apps/desktop/test/editor-measurement.test.ts:18`, `apps/desktop/test/editor-typed.test.ts:95`). So the scripts give each variable as a value, and the guards do not. Executed: `skippedLine` over the real `apps/desktop/package.json` and the nine files the guards skip by default. It named each of them with its script and variable, `role-session.test.ts` with its ten `role:` scripts and their values among them. The second item's wording "skipped, so its reach stays unrun" stands in the line as "so what each reaches stays unrun by this run" (`scripts/gate-skipped.mjs:126`). The third item holds through the daemon's run of the same command with `OWLERY_GATE_NOTES`, and A7 at `apps/desktop/test/chain-gate.test.ts:512` shows the line in the record the chain commits, above its run block.

What matched: whether what worked before still works. The next gate reads its lines through `LINE` at `scripts/gate-record.mjs:89-95`, anchored on `^The gate at`, so a line that opens `The run at` is not read as a run (read; held by A6 at `apps/desktop/test/gate-course.test.ts` and by the build's mutation of `linesIn`). The daemon's `gateText` at `apps/desktop/src/daemon/inspection-records.ts:180` reads the notes through its record reader before it writes them. The new line holds no fence, no comment and no line that opens with `<`, and A7 shows the reader taking it. A run that fails with no file placed, a typecheck that fails, and a run of no test file write no line of the skipped files, as before (read at `scripts/gate-course.mjs:500-509` and `:527-531`). The exit codes are unchanged, since `line` returns false only where the write throws, as before. `apps/desktop/scripts/test-in-electron.mjs:228` starts one vitest per run, so one reporter writes the one record (read).

What matched: whether the tests protect the change. The round listed the seams from the diff and broke four of them in `<clone>`, one at a time, each restored after its run: the reporter's record losing `skipped`, the passing first run's line losing its record, the failed first run's line losing its record, and the second run's line reading the first run's record. Each turned a case red (`## Probes`). The seam from `scripts/gate-record.mjs#linesIn` to the new line is held by the build's mutation claim in `trail/phases/phase-1.md`, read as a claim. The round did not run that break again, since that claim's replaced text is the seam and its tests command runs `gate-course.test.ts`, which holds A6. The seam from the gate's notes to the daemon's record is held by A7, which the round's third break turned red. The seam to the inspector's definition is finding 1.

What matched: each new test, read against its group. `apps/desktop/test/test-failures-record.test.ts` "names the files skipped whole in the record of a run that passed" covers a passed run and an empty list, which the group's first case, a failed run with two skipped files, does not. The five cases of the group "the line of the test files a run skipped whole" in `apps/desktop/test/gate-course.test.ts` each hold a different form or input of H1: A1 with A5, A2 in the notes file, A4's three unreadable records, A5's three unreadable packages, and A6. A7 in `apps/desktop/test/chain-gate.test.ts` is the one case that runs the daemon's chain over the real script. The test files declare no `TARGET`, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0` printed no line, so no pair and no candidate stands to judge.

What matched: the notice of the files past the guide. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0` printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.11.0." (executed), so no file takes a `One subject:` line.

What matched: where the diff put the subject the frame placed. *Scope* item 2 places the composing of the line in `scripts/gate-skipped.mjs`, and the diff puts it there. `scripts/gate-course.mjs` calls `skippedLineOf` and joins the two lines. `scripts/gate-record.mjs#written` only picks singular or plural words for what it says. Both are wiring (read).

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the real suite's first broad gate writes the line of the skipped files below its run line, naming `apps/desktop/test/launch.test.ts` with `measure:launch` and `OWLERY_MEASURE_LAUNCH=1`. Vitest giving a whole-skipped file the module state `skipped` is held by the case in `apps/desktop/test/test-failures.test.ts` over a real vitest run, and the real run is the gate's. | `gaps.md` *Not verified*, first row; `frame/plan.md` *Phases* row 1 | the orchestrator, by the work item's first broad gate, bounded at 45 minutes |
| Whether the closing row of the broad gate cites the line as it stands, and says of a skipped file's reach only that it stayed unrun (A12). | `gaps.md` *Not verified*, second row | the orchestrator, at its close of that row; the inspector reads it |
| The suite beyond the files this round's breaks ran. The `unverified` label of `gaps.md` *Not verified*, third row, is honest: phase 1 names the narrow sets it ran and gives every test file to the broad gate. | `gaps.md` *Not verified*, third row | the orchestrator, by the broad gate |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test-failures-record.test.ts test/test-failures.test.ts` from `<clone>/apps/desktop`, with `skipped` taken out of the record at `apps/desktop/scripts/test-failures.mjs:112` | exit 1: 4 cases failed, the three of `test-failures-record.test.ts` that read the record and the `test-failures.test.ts` case "writes each test file that failed" |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/gate-reruns.test.ts test/gate-course.test.ts` from `<clone>/apps/desktop`, with the second run's line at `scripts/gate-course.mjs:548` given `first` in place of `second` | exit 1: 2 cases of `gate-reruns.test.ts` failed, A3 "runs the files that failed once more" and "appends the two lines to the trail/gate.md" |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/gate-course.test.ts test/chain-gate.test.ts -t "1140"` from `<clone>/apps/desktop`, with the record taken out of the passing first run's line at `scripts/gate-course.mjs:526` | exit 1: 6 cases failed, A8, A1 with A5, A2, A4 and A5 of `gate-course.test.ts`, and A7 of `chain-gate.test.ts`; A6 and A9 passed, as they assert no line of this run |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/gate-reruns.test.ts` from `<clone>/apps/desktop`, with the record taken out of the failed first run's line at `scripts/gate-course.mjs:532` | exit 1: 4 cases failed, A3 among them |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle-review.test.ts test/chain-prompts.test.ts` from `<clone>/apps/desktop`, with the four lines the diff added at `apps/desktop/role-bundle/agents/inspector.md:283-287` taken out | exit 0: 2 files, 70 cases passed; no case fails (finding 1) |
| `node --input-type=module -e` calling `skippedLine` of `scripts/gate-skipped.mjs` with the real `apps/desktop/package.json` and the nine files the guards skip by default | printed one line that names each of the nine with its script and its assignment, `role-session.test.ts` with its ten scripts |
