# Review round 1: 1796627128-the-chain-pty-cases-move-to-the-lightest-layer-that-shows-them

```iadd
target: b9cc5ff0 against origin/release/v0.5.0
```

The round reviewed the range `origin/release/v0.5.0...b9cc5ff0`, which is phases 1 and 1b (`trail/phases/phase-1.md`, `trail/phases/phase-1b.md`), the fold at `fb45aa2d`, and the resolution of the merge of the base at `b9eec021`. Phase 2 is not built and is not reviewed. No earlier round stands, so nothing was carried: every fact below was read or run at the target in a clone made for this round. The round reads the whole range, which answers the third row of `gaps.md` *Not verified* ("The read of phase 1's range and records whole against HEAD"), given to the proofer of round 1.

The findings relate as follows. Finding 1 is a fact a removed `pty` case held that no case holds at the target. Finding 2 is a new case written where *Scope* item 2 says no case is written. Finding 3 is a light case that builds its own world where the file's world serves. Finding 4 is the form of the H2 tables against the handover.

## Findings

### 1. No case holds any longer that a fix pass whose session named an id of two words is committed without `IADD-Built-By:`

```iadd
severity: must
kind: promise not shown
location: `apps/desktop/test/stage-records.test.ts:165-177`, `apps/desktop/test/build-stages.test.ts`, `agentory/threads/1796627128-the-chain-pty-cases-move-to-the-lightest-layer-that-shows-them/trail/phases/phase-1.md:74`
evidence: executed `sh test_tmp_fix_pass_id.sh` with the guard `isSessionId` taken out of `apps/desktop/src/daemon/build-stages.ts:502` in the clone (4 files, 65 cases passed); executed the case "names no session a verdict block cannot name" of `apps/desktop/test/chain-inspection.test.ts` at `origin/release/v0.5.0`, copied into the clone as `test_tmp_base_inspection.test.ts`, under the same mutant (red); executed `grep -rn "two words" apps/desktop/test` (no case of a fix pass); read `apps/desktop/src/daemon/build-stages.ts:502`
```

Why it matters: `build-stages.ts#recordFixPass` writes the trailer `IADD-Built-By:` only where the session's id is one a verdict block can name (`apps/desktop/src/daemon/build-stages.ts:502`). A later inspection reads the builders from that trailer, and `inspection-records.ts` refuses a builder of two words, so a fix pass that wrote such a trailer would stop every later verdict. At the merge base the `pty` case "names no session a verdict block cannot name" of `chain-inspection.test.ts` held that arm: the fix pass's commit carried the routing's trailer alone. The build removed that case. Its light form at `apps/desktop/test/stage-records.test.ts:165-177` holds the other arms, the hand-written trailer passed over and the inspector's list of records, and not this one.

The build claimed in its H1 row (`trail/phases/phase-1.md:74`) that this arm "is the daemon's fix pass stage and is not in the call". The code decides it in `recordFixPass`, a stage function of `build-stages.ts`, which runs with no daemon. `frame/design.md` *Scope* item 2 lets a `pty` case go only where the light case asserts the same fact and the `pty` case asserts nothing more, and acceptance row 2 asks the light case to assert each value the `pty` case asserted. The probe took the guard out, and the four files that hold the fix pass's record and the moved inspection cases all passed. The base's `pty` case failed under the same mutant. The search for "two words" is a sample of the class: a case that spells the id otherwise would escape it, and the probe ran four files, not the suite.

The fix is a case of `recordFixPass` in `build-stages.test.ts`, the file of its module by *Scope* item 3, and the H1 row corrected to name it. The names below stand in the tree at the target, but the fixture's setup has not been run; the fix pass runs the case and shows it red with the guard taken out (contract rule 15).

```ts
// apps/desktop/test/build-stages.test.ts: names to add to its imports, each
// into the import of its module the file already holds where it holds one:
//   `fixPassCommitted`, `recordFixPass` from "../src/daemon/build-stages";
//   `standingOf` from "../src/daemon/chain/standing";
//   `stepOwed` from "../src/daemon/chain/step";
//   `routingText` from "../src/daemon/chain/routing";
//   `closesBlock`, `commitFix`, `roundRecord` from "./chain-roles";
//   `BRANCH`, `commandWorld` from "./chain-command-run";
//   `HEADING` from "./chain-work-item".

describe("the fix pass's record (#54)", () => {
  /** A repository on `BRANCH` whose one commit after `main` is the build, built once for the group; each case commits the routing and round 1 on its copy. */
  const reviewedWork = world(() => commandWorld());

  it("commits the record of a fix pass whose session named an id a verdict block cannot name with the routing's trailer alone, and one with an id with `IADD-Built-By:`", async () => {
    for (const [by, body] of [["two words", TRAILER], ["s-1", `${TRAILER}\nIADD-Built-By: s-1`]] as const) {
      const { repo } = await reviewedWork.copy(cleanups);
      write(repo, `${DIRECTORY}/routing.md`, routingText(NAME, BRANCH, TODAY));
      const routed = commitAll(repo, "chore: declare the work item's routing");
      write(repo, `${DIRECTORY}/trail/rounds/round-1.md`, roundRecord(HEADING(1), `${routed} against main`, [1]));
      commitAll(repo, "chore: record review round 1");
      const place = { worktree: repo, branch: BRANCH, directory: join(repo, DIRECTORY) };
      const standing = await standingOf(repo, place.directory, head(repo), "main", "worktree");
      const step = stepOwed(standing);
      if (step.is !== "fix-pass") throw new Error(`the records owe ${step.is}, where the case reads a fix pass`);
      const fix = commitFix(repo);
      const committed = await fixPassCommitted(place, standing, step);
      await recordFixPass(place, standing, step, { committed, answer: closesBlock(1, `fixed ${fix}`), builtBy: by });
      expect(commitsAfterMain(repo).at(-1), by).toMatchObject({ subject: "chore: record the fix pass of round 1", body });
    }
  });
});
```

```md
| names no session a verdict block cannot name, and | function now | process | `apps/desktop/src/daemon/stage-records.ts#recordVerdict`, `build-stages.ts#recordFixPass` | Rewritten as calls in `stage-records.test.ts`, and the arm of a fix pass whose session named an id of two words, committed with the routing's trailer alone, as a call of `recordFixPass` in `build-stages.test.ts`; the hand-written trailers and the prompt's list are `stage-records.test.ts`'s. |
```

```iadd
verdict: fixed 63735981
answer: Added the case "commits the record of a fix pass whose session named an id a verdict block cannot name with the routing's trailer alone, and one with an id with `IADD-Built-By:`" to `apps/desktop/test/build-stages.test.ts`, a call of `recordFixPass` on a copy of `commandWorld`, as the paste-ready case wrote it with its names; it ran green at the first run (executed: `node scripts/test-in-electron.mjs test/build-stages.test.ts`, 7 cases passed). Seen red with only the guard of `build-stages.ts:502` taken out (`given.builtBy !== null && isSessionId(given.builtBy)` read `given.builtBy !== null`): it failed on the line `two words: expected { ...(3) } to match object { ...(2) }`, the received body being `IADD-Routing: ...` followed by `IADD-Built-By: two words`, and the six other cases stayed green; the file was restored with `git checkout -- apps/desktop/src/daemon/build-stages.ts` (executed). The H1 row of `trail/phases/phase-1.md` for this case is corrected in `9dcaac38`, since its sentence was false of its own commit (the arm is `recordFixPass`'s and needs no daemon). The `evidence:` line names no listing command, so none is run again.
```

### 2. A new case in `chain.test.ts` holds nothing its group did not hold already

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/chain.test.ts:647-654`, `agentory/threads/1796627128-the-chain-pty-cases-move-to-the-lightest-layer-that-shows-them/trail/phases/phase-1b.md:26`
evidence: executed `sh test_tmp_ceiling_group.sh` under three mutants of `apps/desktop/src/daemon/chain/step.ts#inspectionBefore` in the clone (each red in the group without the new case, and red in the new case); read `apps/desktop/test/chain.test.ts:630-667`
```

Why it matters: `frame/design.md` *Scope* item 2 says "A `function now` case that a light case already holds goes with no new case, and its row names that case's file." Phase 1b split the `pty` case "counts the undecided verdicts alone toward the ceiling of rulings" and wrote its count as a new case of `chain.test.ts` with a ceiling of 1 (`apps/desktop/test/chain.test.ts:647-654`). The group "what a chain does at the step `inspection`" already holds each fact the new case asserts. A withheld verdict counts for none of the undecided ones in the case of scenario 12. `defer` is offered only past the ceiling in the case of scenarios 13 and 16. The question is carried to the inspection past the ceiling in the case of scenario 14.

The probe ran the group without the new case under three mutants of `inspectionBefore`. With `defer` offered at the ceiling (`>=` for `>`), the case of scenarios 13 and 16 failed. With no question carried (`carried: null`), the case of scenario 14 failed. With a withheld verdict counted (`is !== "cleared"`), the case of scenarios 13 and 16 failed. The new case also failed under each, which agrees with phase 1b's mutation table, but the table read only the new case and not its group. The file is past the guide of 800 lines, and this case is the only growth this work gives it.

The fix takes the case out, and the H1 row names the cases that hold the count:

```ts
// apps/desktop/test/chain.test.ts: remove the case at lines 647-654,
// "counts the undecided verdicts alone toward a ceiling of rulings of 1: ...".
```

```md
| counts the undecided verdicts alone toward the ceiling of rulings | function now | removed, the count; process, `stage-records.test.ts` | `chain/step.ts#inspectionBefore`; `stage-records.ts#recordVerdict` | Split by what each part pins. The count is held already by the cases of `chain.test.ts` "runs the inspector, offering all three verdicts" (a withheld verdict counts for none), "owes the newest undecided verdict's ruling" (`defer` past the ceiling alone) and "offers the inspector `cleared` and `withheld` alone" (the questions carried past the ceiling). The refusal of an `undecided` answer where only `cleared` and `withheld` were offered is `recordVerdict` with `offersUndecided: false` in `stage-records.test.ts`. That the daemon's ruling prompt offers `step or defer>` stays in the kept case "rules on the first two undecided verdicts of an inspection where the daemon's options name no ceiling". |
```

The departure of phase 1b that sends the count to `chain.test.ts` (`trail/phases/phase-1b.md`, *Departures from the frame*, first item) is a record of the phase's account, and the fix pass corrects it only where it chooses to.

```iadd
verdict: fixed bd752c1c
answer: Removed the case "counts the undecided verdicts alone toward a ceiling of rulings of 1: ..." from `apps/desktop/test/chain.test.ts`. The group still catches the mutant the proofer's table names as the count, run again with the case gone: `verdict.is !== "cleared"` at `chain/step.ts` line 611 failed "owes the newest undecided verdict's ruling before another inspection ..." (1 failed, 56 passed), and `step.ts` was restored with `git checkout` (executed). `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` now prints that no file grew past the guide (executed). Sentences of the phase records that this fix makes false of HEAD stay as they read, since each was true of its own commit: `trail/phases/phase-1b.md` H1's row "counts the undecided verdicts alone toward the ceiling of rulings" (it names a count in `chain.test.ts` with a ceiling of 1; HEAD holds the count in the cases "runs the inspector, offering all three verdicts", "owes the newest undecided verdict's ruling ..." and "offers the inspector `cleared` and `withheld` alone ..."), its *Departures from the frame* first item, the row "`chain.test.ts`, the new case alone" of its mutation table, the `chain.test.ts` row of its H2 table and its `file-sizes-notice` sentence about the 9 lines the phase grew. `frame/design.md` G9's row at line 112 ("it moves to `chain.test.ts`") still reads true, as `chain.test.ts` holds the count.
```

### 3. A case of `chain-standing.test.ts` builds a world of its own where the file's world serves it

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/chain-standing.test.ts:126-135`
evidence: read `apps/desktop/test/chain-standing.test.ts:126-143`, `apps/desktop/test/chain-command-run.ts:70-81`, `agentory/threads/1796627128-the-chain-pty-cases-move-to-the-lightest-layer-that-shows-them/trail/phases/phase-1.md:186`
```

Why it matters: `frame/design.md` *Scope* item 4 says a light file "builds its world once and gives each case a copy". The case "refuses a line of the inspection the head holds" calls `commandWorld()` itself (`apps/desktop/test/chain-standing.test.ts:127`), a repository built with git for this case alone, and then commits the inspection on it. The file already builds the same world once as `builtWork` (`apps/desktop/test/chain-standing.test.ts:139`), and the case's own history starts after that world's last commit. Phase 1 claimed for the cases of this file that "each needs a history of its own before its first read" (`trail/phases/phase-1.md:186`). That holds for the cases of the plan, the base and the merge of another work item, and it does not hold for this case. The cost is one world's build each run, which *One world per file* of `docs/testing.md` measures at most git processes of a case.

```ts
  it("refuses a line of the inspection the head holds, with the file and the line, and leaves the file as it is", async () => {
    // `builtWork` and `read` are declared at module level below this describe; a case body runs after the module is read, so both stand when it runs.
    const { repo, main } = await builtWork.copy(cleanups);
    commitInspection(repo, { workItem: NAME, branch: BRANCH, base: main });
    appendFileSync(join(repo, DIRECTORY, "inspection.md"), "\n<!-- a note of the person's -->\n");
    commitAll(repo, "docs: note the inspection");
    const unread = git(repo, "show", `HEAD:${DIRECTORY}/inspection.md`);
    await expect(read(repo)).rejects.toThrow(new RegExp(`^the reader refuses line \\d+ of ${DIRECTORY}/inspection\\.md: the line begins with \`<!--\``, "u"));
    expect([git(repo, "show", `HEAD:${DIRECTORY}/inspection.md`), status(repo)]).toEqual([unread, []]);
  });
```

The import of `rmSync` at `apps/desktop/test/chain-standing.test.ts:12` is then unused, since its one use is the cleanup at `:128`, and goes with it.

```iadd
verdict: fixed 439a249c
answer: The case "refuses a line of the inspection the head holds, ..." of `apps/desktop/test/chain-standing.test.ts` now takes `builtWork.copy(cleanups)` and reads with the file's `read`, as the paste-ready case wrote it, and the unused `rmSync` import is gone; `builtWork` and `read` are module-level `const`s below the describe, and the case body runs after the module is read, so both stand (executed: `node scripts/test-in-electron.mjs test/chain-standing.test.ts`, 12 cases passed; `pnpm run typecheck` in `apps/desktop` exited 0). `commandWorld` stays imported, since `builtWork` and `smallWork` call it.
```

### 4. The phases' H2 tables are not in the form H2 fixes

```iadd
severity: should
kind: handover mismatch
location: `agentory/threads/1796627128-the-chain-pty-cases-move-to-the-lightest-layer-that-shows-them/trail/phases/phase-1.md:154-170`, `agentory/threads/1796627128-the-chain-pty-cases-move-to-the-lightest-layer-that-shows-them/trail/phases/phase-1b.md:39-46`
evidence: read `agentory/threads/1796627128-the-chain-pty-cases-move-to-the-lightest-layer-that-shows-them/frame/design.md:462`, `agentory/threads/1796627128-the-chain-pty-cases-move-to-the-lightest-layer-that-shows-them/trail/phases/phase-1.md:156-170`, `agentory/threads/1796627128-the-chain-pty-cases-move-to-the-lightest-layer-that-shows-them/trail/phases/phase-1b.md:41-46`
```

Why it matters: H2 of `frame/design.md` *Data & interfaces* fixes the table that work item (6) reads the files' times from. It names the columns `File`, `Before, s`, `After, s`, `Ratio` and `Expected ratio`, `-` for a time a file did not have, each time the reporter's line of its run, and the commits and the loads below the table. Both phase records head the last column `Expected ratio (G7)`, and write the load inside each time's cell, as `8.48 (load 2.69, 2.86)`. Phase 1's row of `chain-store.test.ts` reads `not measured` where the file had a time it did not read. Phase 1b's row of `chain-inspection.test.ts` holds sentences in its `Ratio` and `Expected ratio` cells. A reader that takes the cells as the times H2 promises, as work item (6)'s measured run does, meets text where a number stands.

The two ratios phase 1b wrote in one cell come from the frame, not the build. G7 compares the time after the last phase that changes a file with the time before the first phase that does, and H2 reads `Before` at the phase's base. The fix keeps H2's cells and puts the second comparison below the table:

```md
| File | Before, s | After, s | Ratio | Expected ratio |
|---|---|---|---|---|
| `apps/desktop/test/chain-inspection.test.ts` | 32.65 | 16.07 | 0.49 | 0.30 |
| `apps/desktop/test/chain-standing.test.ts` | 1.29 | 3.99 | - | - |
| `apps/desktop/test/stage-records.test.ts` | 3.71 | 5.70 | - | - |
| `apps/desktop/test/chain.test.ts` | 0.311 | 0.308 | - | - |

Before ran at `be952aae` and after at `7f5f44b0`. The 1-minute load before and after each run: `chain-inspection.test.ts` 3.07 and 3.12 before, 3.92 and 3.35 after; `chain-standing.test.ts` 3.12 and 3.12, 3.35 and 3.24; `stage-records.test.ts` 3.12 and 4.07, 3.24 and 3.20; `chain.test.ts` 4.07 and 4.07, 3.20 and 3.20. G7's expected ratio, 0.30, is of the time before phase 1, 47.28 s, and `chain-inspection.test.ts` stands at 0.34 of it.
```

Phase 1's table takes the same form: the header `Expected ratio`, each time as a number, the loads in a list below it, and the row of `chain-store.test.ts` with `-` before and its reason below the table.

```iadd
verdict: fixed 9dcaac38
answer: Both H2 tables take H2's columns: the last column is headed `Expected ratio`, each cell holds one number or `-`, and the loads stand in a list below the table. Phase 1's `chain-store.test.ts` row reads `-` before with its reason below the table. Phase 1b's `chain-inspection.test.ts` row reads 0.49 and 0.30, with the comparison to phase 1's before (47.28 s, 0.34) in the sentence below the table. Phase 1b's table keeps `Before ran at` and `After at` in the paragraph above it, where the commits stood already, and the paste-ready fix's sentence for them was not repeated below the table. The `evidence:` line names no listing command, so none is run again.
```

## Confirmations

What matched: no file under `apps/desktop/src` changed in the range (acceptance row 5), executed `git diff --stat origin/release/v0.5.0...HEAD -- apps/desktop/src`, which printed nothing.

What matched: the five new light files and the two grown ones pass alone at the target, each under its layer's budget and with its layer's guard: `build-stages.test.ts`, `chain-standing.test.ts`, `stage-records.test.ts` and `stages-before-build.test.ts` of `process`, and `frame-batch.test.ts`, `chain.test.ts` and `chain-store.test.ts` of `logic`, 7 files and 127 cases (executed, acceptance rows 3 and 6). Each names on its first line the layer *Scope* item 3 gives it (read).

What matched: each case of the seven files of phase 1 at the merge base has a row in `trail/phases/phase-1.md` H1, and each of the eight rows marked `pty, not moved` has a row in `trail/phases/phase-1b.md` H1 that stands over it as H1 states (executed: a script matched each `it(` title of the seven files at `c4d0adea` against the rows' opening words; acceptance row 1). The one row with no `it(` title, "commits the change at once where the chain stopped" of `chain-route-change.test.ts`, names the cases its `STOPPED` loop makes (read).

What matched: the thirteen cases of `chain-judgments-route.test.ts` moved whole to `stages-before-build.test.ts`, executed by comparing each removed line with the lines of the new file, where only the header comment and the imports differ. The removed cases of `chain-build.test.ts`, `chain-frame.test.ts`, `chain-start-stopped.test.ts`, `chain-route-change.test.ts` and `chain-inspection.test.ts` were read against the light case each H1 row names (acceptance row 2). Each light case asserts the values its `pty` case asserted of the unit's answer, but for finding 1. What the light cases leave is the daemon's wrap of a sentence, its stage list or its pull request, which the kept `running system` cases hold, as the two phase records name.

What matched: the case removed from `chain-frame.test.ts`, "owes round 1 and runs no framer where the routing names a framer and the branch holds a build", is held by `apps/desktop/test/chain.test.ts:383-385`, where a framer's standing with `built: true` owes round 1, framed or not (read).

What matched: each stage whose cases moved keeps in its `pty` file one case end to end for the input taken and one for the input refused (acceptance row 4), read in `chain-inspection.test.ts`, the file the `check:` line of `docs/testing.md` *A case that only reads an input is a call* names among others: the withheld and cleared verdicts are taken at `apps/desktop/test/chain-inspection.test.ts:51` and `:280`, and the refused answer at `:81`.

What matched: the merge at `b9eec021` kept the four builders the branch added to `apps/desktop/test/chain-roles.ts` and took the base's `fixes`, and the branch's diff of that file from the base holds those four builders and their import alone (executed: `git show b9eec02 -- apps/desktop/test/chain-roles.ts` and `git diff origin/release/v0.5.0...HEAD -- apps/desktop/test/chain-roles.ts`). The merge changed `apps/desktop/src/daemon/build-stages.ts` and `chain/step.ts`, which the light files call, and the run above passed on the merged tree (executed).

What matched: the light files reach a world past `built` without `stageWorld`, as the `chosen` row of `frame/plan.md` on a `process` case's records states: `build-stages.test.ts` copies `stageWorld("built")`, which starts no daemon (`apps/desktop/test/chain-run.ts:439`), and `stage-records.test.ts` and `chain-standing.test.ts` commit the records on `commandWorld` (read).

One subject: `apps/desktop/test/chain.test.ts` holds the order of a work item's chain, the step `chain/step.ts` and its helpers derive from a standing given as a value, and the 9 lines this work added are a case of that order's step `inspection`, which finding 2 takes out again.

The case "writes no verdict of an answer it cannot take" of `chain-inspection.test.ts` still calls `inspectionText` for five refused answers (`apps/desktop/test/chain-inspection.test.ts:103-112`), where its H1 row says "its calls move to `inspection-records.test.ts`" (`trail/phases/phase-1.md:61`). `inspection-records.test.ts` holds each of the five sentences already (executed: `grep -lF` of each sentence). The case is the shape *A case that only reads an input is a call* asks for, one arm end to end and a call for each other input, and no reader of the row does anything different, so the round opens no finding for it.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether each case phases 1 and 1b kept in a `pty` file starts from the world of its own stage, as `frame/design.md` *Scope* item 5 asks. The round read the world option of every kept case of the seven files, and found none that runs a stage its fact does not need, but did not read each case's fact against its stages. The second row of `gaps.md` *Not verified* names the same read. | `apps/desktop/test/chain-build.test.ts`, `apps/desktop/test/chain-frame.test.ts`, `apps/desktop/test/chain-inspection.test.ts`, `apps/desktop/test/chain-judgments-route.test.ts`, `apps/desktop/test/chain-route-change.test.ts`, `apps/desktop/test/chain-start-stopped.test.ts` | The orchestrator, which gives the read to phase 2's crafter or a later round, as that row states. |
| Whether anything holds, after the removal *Removes* decides, what the removed `pty` case of a chain stored `sealed` asserted beyond `chainRead`: that the work item's stored pull request stays across the read, and that a start on the head the pull request was pushed at runs no stage and opens no pull request. `chain-store.test.ts` holds the read alone, and the round found no other case of a `sealed` chain (executed: `grep -rn sealed apps/desktop/test`). | `agentory/threads/1796627128-the-chain-pty-cases-move-to-the-lightest-layer-that-shows-them/frame/design.md:473` | The orchestrator, which asks the framer whether the frame's removal stands. |
| The broad gate and the whole suite at the target. The round ran the seven light files and the probes alone, and labels the suite `unverified`. | the target `b9cc5ff0` | The orchestrator, by its broad run after the rounds settle. |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0`, in the clone | Printed one line: `apps/desktop/test/chain.test.ts: 829 lines, past the guide of 800, and 820 at the merge base with origin/release/v0.5.0.` |
| `sh test_tmp_ceiling_group.sh`, with `defers: undecided >= ceiling` in `chain/step.ts#inspectionBefore` | The group without the new case: 1 failed, "owes the newest undecided verdict's ruling" (scenarios 13 and 16), 3 passed. The new case alone: failed. |
| The same, with `carried: null` in the last line of `inspectionBefore` | The group without the new case: 1 failed, "offers the inspector `cleared` and `withheld` alone" (scenario 14), 3 passed. The new case alone: failed. |
| The same, with the undecided count taken as `verdict.is !== "cleared"` | The group without the new case: 1 failed, "owes the newest undecided verdict's ruling", 3 passed. The new case alone: failed. `step.ts` was restored with `git checkout`. |
| `sh test_tmp_fix_pass_id.sh`, with the `isSessionId` test taken out of `build-stages.ts:502` | `build-stages.test.ts`, `chain-inspection.test.ts`, `chain-command-stages.test.ts` and `stage-records.test.ts`: 4 files passed, 65 cases passed. |
| `node scripts/test-in-electron.mjs test/test_tmp_base_inspection.test.ts -t "names no session a verdict block cannot name"`, the base's `chain-inspection.test.ts` under the same mutant | 1 failed, 27 skipped. The file was removed and `build-stages.ts` restored with `git checkout`; `git status --short` printed nothing. |
| `node scripts/test-in-electron.mjs` over `build-stages`, `chain-standing`, `stage-records`, `stages-before-build`, `frame-batch`, `chain` and `chain-store` test files, at the target | 7 files passed, 127 cases passed. |
