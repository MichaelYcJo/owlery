# Review round 3: 1796197070-a-one-finding-fix-pass-takes-a-whole-verifying-round

```iadd
target: 4b98e963, fixes 4450d3df..4b98e963
```

This is a verifying round after a merge of the base. Round 2's target is `4450d3df`, and the inspection cleared `aab22fa7` (recorded at `b76de5aa`). The range holds two merges of the base. `bf336b2e` brought #536, #636 and #538 and was resolved by hand. `84f47dab` brought #539, and `git show --remerge-diff --format= --name-only 84f47dab` prints no path. The code this round reviews is the resolution of `bf336b2e` and the branch's own commits: `5db36cb6` (S8's second sentence), `297ffa58` (the merge's record), `fda19181` (the framer's fold), `90adcfd9` (the cases for S17 and S18) and `4b98e963` (their record). The base is `origin/release/v0.3.3` at `2be8a492`. What the merges brought from the base is other work items' text, and this round reviews none of it. It holds this work's diff against the merged tree. #536's H3 and #538's H1 to H3 were read in the base's threads for their terms.

Carried from rounds 1 and 2, and not re-derived: that the count of H1 runs the check's commands one for one (the parity case of `apps/desktop/test/small-change.test.ts`), and that H3's prompt, reader and body copy hold. Round 2 confirmed the four findings of round 1 and left none, so no `confirms:` line is owed here. The merge undid none of those four fixes. `apps/desktop/src/daemon/chain/step.ts:387` still reads the route before the count under `Inspection` `none` (round-1#1). The four operations round-1#2 added stand in `frame/design.md` `## Rule changes`, and the fold did not touch them. `apps/desktop/role-bundle/agents/inspector.md:98` still says "with no round where", and the core row at `apps/desktop/role-bundle/skills/core/SKILL.md:117` names a records-only fix (round-1#3). `apps/desktop/role-bundle/templates/records/sdd-inspection.md:17` still holds the `confirms:` line (round-1#4). `test/role-bundle-review.test.ts` passed at the target.

## Findings

### 1. Two of the cases `90adcfd9` adds hold nothing their group does not already hold

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/chain.test.ts:569-579`, `apps/desktop/test/chain.test.ts:640-645`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain.test.ts -t "#538 scenario"` with `inspectionBefore`'s ruling condition made false; `... -t "the step a chain owes"` with `newest.is === "undecided" ||` taken out of `unconfirmedBy`; `... -t "scenario 19|naming the finding left to fix alone"` with `=== "fixed"` made `!== "rejected"` in `confirmationsOwed`; read `apps/desktop/test/chain.test.ts:166`, `:552-567`, `:657-668`, `apps/desktop/src/daemon/chain/step.ts:533-539`
```

Why it matters: a case that repeats its group's cases costs a run every time the file runs, and its title says it holds an order that no line of it holds. The proofer's rule *Each new test is read against its group* makes such a case a `should` finding. Both cases state facts of S17 and S18, so the exception for a case that holds no fact of the frame does not apply.

The S18 case at `apps/desktop/test/chain.test.ts:569-579` makes three assertions. Its title says it holds "the ruling of an undecided verdict before the inspection that names the findings owed a confirmation". Each assertion repeats a case of its own group:

- `stepOwed(gated)` with three `undecided` verdicts gives the step `inspection` with `owed: ["round-1#1"]` and no round. The S4 case already asserts that an `undecided` newest verdict on a small pass owes the inspection and no round (`chain.test.ts:166`). With the `undecided` exception taken out of `unconfirmedBy`, that case fails too (probe 2 below). The step's `owed` does not depend on the verdicts (`confirmationsOwed`, `step.ts:400-402`), so naming it here pins nothing new.
- `inspectionBefore({ verdicts: undecided, unruled: true, carried }, CEILING, DAEMON)` is `ruling` with `defers: true`. #538's scenario 13 case at `chain.test.ts:552-560` makes the same call on three `undecided` verdicts. `inspectionBefore` reads only `verdicts`, `unruled` and `carried` (`step.ts:533-539`), so the different commit of the verdicts changes nothing. With the ruling's condition made false, #538's case fails alone among the `#538 scenario` cases (probe 1 below). That is the mutant `trail/phases/merge-1-cases.md` names for the S18 case.
- `inspectionBefore` with `unruled: false` is `inspect` with `carried`. #538's scenario 14 case at `chain.test.ts:562-567` asserts the same call.

So the case pins no order. The order lives in `daemon-chain-run.ts#runInspection`, which calls `inspectionBefore` and then hands `step` (with `owed`) and `at.carried` to `inspectionStage`. Each of those wires has its own case already. The prompt case at `apps/desktop/test/chain-prompts.test.ts:421-432` is the one new fact S18 needed, an owed finding and a carried question in one prompt, and it stays.

The second S17 case at `apps/desktop/test/chain.test.ts:640-645` asserts two things. A settlement that deferred every finding and committed only in the work item's directory owes the gate. Then the inspection is owed with `owed: []`. #538's case at `chain.test.ts:657-668` already asserts the first with the same standing ("The settlement's own commit changes the work item's directory alone, so the broad gate follows it"). The first S17 case at `chain.test.ts:626-638` already asserts that a deferred finding is owed no confirmation (`owed: ["round-1#2"]` beside `deferred decision 4`). With `confirmationsOwed` reading `!== "rejected"`, both the first S17 case and #538's case fail (probe 3 below). S17's own *Verifiable how* cell says so: "the deferral and the settlement's commit stand in its settlement cases".

Claimed: `trail/phases/merge-1-cases.md` says each mutant failed the new case it names. That holds, and those mutants fail the older cases as well.

The fix deletes the two cases. S17's and S18's cells still hold after it, since the cases they name for the ruling, the deferral and the settlement's commit are #538's, which stay. If the orchestrator wants S18's order held from end to end, the alternative is one case of `apps/desktop/test/chain-inspection.test.ts` on the fake adapter, in place of the S18 case. That case would have a small pass with an owed finding and a third `undecided` verdict past the ceiling. It would assert that the ruling stage runs first, and then that the inspector's prompt names `round-1#1` and the carried question.

```diff
--- a/apps/desktop/test/chain.test.ts
+++ b/apps/desktop/test/chain.test.ts
@@ describe("what a chain does at the step `inspection`", () => {
-  it("owes the ruling of an undecided verdict before the inspection that names the findings owed a confirmation, and past the ceiling offers `cleared` and `withheld` alone with the question carried, the owed findings still named by the step (S18)", () => {
-    const fixed = [round(1, closedRecord(1, `${A} against main`, { 1: `fixed ${B}` }))];
-    const undecided = [verdict("undecided"), verdict("undecided"), verdict("undecided")].map((each) => ({ ...each, commit: HEAD }));
-    const carried = [{ id: 3, question: "Does run 3 read the frame as the build does?" }];
-    const gated = { ...NOTHING, rounds: fixed, count: SMALL, gateCommit: HEAD, inspected: HEAD, verdictCommit: HEAD, verdicts: undecided, carried };
-    // No round is owed for an undecided verdict, and the step is the inspection with the finding owed.
-    expect(stepOwed(gated)).toEqual({ is: "inspection", round: 1, commit: HEAD, run: 4, owed: ["round-1#1"] });
-    // At that step the ruling comes first, with `defer` offered; once ruled, the inspector is offered two verdicts and the carried question.
-    expect(inspectionBefore({ verdicts: undecided, unruled: true, carried }, CEILING, DAEMON)).toMatchObject({ is: "ruling", defers: true });
-    expect(inspectionBefore({ verdicts: undecided, unruled: false, carried }, CEILING, DAEMON)).toEqual({ is: "inspect", carried });
-  });
-
@@ describe("a fix pass after a settlement (#538, with S17)", () => {
-
-  it("owes the settlement's own commit no round and no count where it changed the work item's directory alone and the deferral closed each finding, and owes no confirmation of a finding deferred (S17)", () => {
-    const rounds = left("deferred decision 4");
-    const settled = { ...NOTHING, rounds, count: null, changed: [`${DIRECTORY}/decisions.md`, `${DIRECTORY}/trail/rounds/round-1.md`] };
-    expect(stepOwed(settled)).toEqual({ is: "gate", round: 1, head: HEAD });
-    expect(stepOwed({ ...settled, gateCommit: HEAD, inspected: HEAD })).toEqual({ is: "inspection", round: 1, commit: HEAD, run: 1, owed: [] });
-  });
```

```iadd
verdict: fixed d8105591
answer: The two cases are removed as the diff gives them: the S18 step case of "what a chain does at the step `inspection`" and the second S17 case of "a fix pass after a settlement". The alternative of a daemon case in `chain-inspection.test.ts` is not taken, as asked. The first S17 case and the S18 prompt case of `chain-prompts.test.ts` stand, and `trail/phases/merge-1-cases.md` says which cases stand and why the two went, and names the case that holds the ruling's red run and the deferral's now. Executed: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain.test.ts` in `apps/desktop`, 1 file and 47 cases passed; `pnpm run typecheck` exited 0. The fix removes cases and adds no mechanism.
```

## Confirmations

What matched: every hunk of `bf336b2e` keeps all three works' code. I read `git show --remerge-diff --ignore-submodules=none bf336b2e` hunk by hunk against `trail/phases/merge-1.md`'s table. `Standing` holds #536's `resolved` and its `LapsedPath[]` `sinceCleared`, #538's `unconverged`, `settlements`, `unruled` and `carried`, and this work's `recordsOnly`, `count` and `verdictCommit`. `keeps` follows #536 and drops the `cleared === inspected` shortcut, and `unconfirmedBy` calls it so (`step.ts:404-423`). The `Gate` type is #538's. The import lines and `standingOf`'s returned fields are the union. `inspectionPrompt` and `inspectionStage` take both `owed` and `carried`, and the prompt's body shows both (`prompts.ts:203-236`). `inspection-state.ts` keeps #536's filter of unread merges and then this work's line on unconfirmed findings. In `inspector.md`, the merged step 4 states the `confirms:` lines, the three verdicts, #538's clause and this work's sentence on `cleared` (`inspector.md:116-130`). The two files git merged that were edited, `chain-settlement.test.ts` and `pr-check-gate.test.ts`, take this work's three fields and `owed: []` alone. Executed: `test/chain.test.ts`, `test/chain-prompts.test.ts`, `test/pr-check-gate.test.ts` and `test/chain-settlement.test.ts` passed together, 4 files and 99 cases. `test/role-bundle-review.test.ts`, `test/inspection-state.test.ts` and `test/chain-inspection.test.ts` passed together, 3 files and 54 cases.

What matched: S8's build holds what the frame says, and it agrees with the check of the tree. `5db36cb6` moves `Standing.resolved` out of `outside`, and so out from under the count, into its own term beside `rejected` (`step.ts:381-388`). A merge after the last target whose resolution changed a path outside the work item's directory, or cannot be read, now owes the round whatever the count. A cleared verdict that confirmed the fix does not stand in its place. That is H2's clause and S8's second and third sentences. `pr-check/skills/code-review/scripts/chain_check.py#records` reads the same. Where the tail is small it walks the merges again with `merges_only`, and a `merge` or `unreadable` answer sets `held` false, so no finding is the inspector's to confirm. Probe 4 shows both readers agree at this branch's own head: the tree's check prints "the last round's `target:` is behind HEAD: the resolution of merge `bf336b2e` after it changed `apps/desktop/role-bundle/agents/inspector.md`". That merge is what owes this round. The new case can fail. With the merge commit's composition put back, so that the resolution is read inside `outside` under the count, the S8 case fails, and so does the history "a small commit of the branch's own after the last round, then a merge commit that itself writes a file" of `pr-check-gate.test.ts` (probe 5). This reproduces `merge-1.md`'s second red run. The parity case's S12 history holds a commit no finding names. A small `fixed` pass followed by such a merge is held on the daemon's side alone, by the S8 case. By reading, the check's records arm takes it down the same branch (`merges_only`, then `held = False`).

What matched: the fold states what the code at HEAD does. Each of H2's added sentences was read against `step.ts`. A pass small by count after a settlement owes the gate and the inspection. A pass over the bound, or with no count, owes the round. A settlement's `reject` writes `verdict: rejected` (#538's H2), which owes the round whatever the count. A settlement's commit stays in the work item's directory, so it reaches neither `outside` nor the count. `confirmationsOwed` names `fixed` closes alone, so `deferred decision <id>` is owed nothing (`step.ts:400-402`). `unconfirmedBy` returns nothing at an `undecided` newest verdict (`step.ts:420`), so the step is the inspection, where `runInspection` (`daemon-chain-run.ts:762`) gives #538's ruling first and then hands the step's `owed` and the ruling's `carried` to one prompt. `keeps` reads `sinceCleared` at a cleared head too, and an unread merge fails it. The fold's S8 cell names the case by its title, and that case stands.

What matched: the first S17 case can fail. With `confirmationsOwed` reading `!== "rejected"`, it fails (probe 3). I read the S18 prompt case at `chain-prompts.test.ts:421-432` against `prompts.ts:224-230`. It asserts the owed line, then the `confirms:` instruction, then the line saying `cleared` and `withheld` alone, then the carried question, then the paths. A prompt that dropped either part where the other is given fails one of its assertions.

What matched: the changelog's first item and `gaps.md` say what `5db36cb6` does. The row `297ffa58` removed stood under `## Not done`, not `## Not verified`, and it named S8's second sentence as waiting for #536, which `5db36cb6` built.

The S17 and S18 cells of `frame/design.md` still say "none yet holds" the cases `90adcfd9` then wrote. This is no finding. `trail/phases/merge-1-cases.md` names those cases, and a reader who looks for them finds them in the files the cells name.

No file the range changed passed 700 lines; the largest is `apps/desktop/test/chain.test.ts`, 683. `agentory/config.json` holds no `File length` key, so no notice names a file for its subjects.

The plugin's own `skills/code-review/scripts/chain_check.py` (AgenticSeal 0.47.1) owes no round at this head. It prints only the gate behind HEAD and the lapsed inspection, since it does not read a merge's resolution as owing a round. The tree's `pr-check/` copy, which holds #536, does owe the round. The round follows the tree's check and the daemon's order.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate, the typecheck and `test:app` at the target: this round ran seven test files narrowly and nothing broad | `agentory/config.json` `Broad gate` | the orchestrator's broad run |
| Whether phase 2's run on the real path is owed again now that `bf336b2e` and `5db36cb6` changed `stepOwed` and the inspection's prompt; the closed rows of `gaps.md` `## Not verified` name the heads `a9fe627b` and `4450d3df` | `agentory/threads/1796197070-a-one-finding-fix-pass-takes-a-whole-verifying-round/gaps.md` | the orchestrator, after the last round |
| The inspection, which `bf336b2e`'s resolution lapsed | `agentory/threads/1796197070-a-one-finding-fix-pass-takes-a-whole-verifying-round/inspection.md` | the inspector, after the broad run |
| Whether the rule changes still parse and place after the merge: `merge-1.md` claims a probe did so; read as a claim, not re-run | `frame/design.md` `## Rule changes` | not probed; the fold changed no operation |

## Probes

| Command | Result |
|---|---|
| probe 1: in `apps/desktop` of the scratch clone at the target, `inspectionBefore`'s `standing.unruled && newest?.is === "undecided"` made `false`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain.test.ts -t "#538 scenario"` | exit 1; #538's scenario 13 and 16 case failed, and the other `#538 scenario` cases passed; source restored |
| probe 2: `newest.is === "undecided" \|\|` taken out of `unconfirmedBy`, then the same command with `-t "S18"`, and again with `-t "the step a chain owes"` | exit 1 each; the S18 case failed, and in the group the case "owes the verifying round where the newest verdict on the commit the inspection is owed on ..." failed, 25 passed; source restored |
| probe 3: `=== "fixed"` made `!== "rejected"` in `confirmationsOwed`, then the same command with `-t "S17"`, and again with `-t "scenario 19\|naming the finding left to fix alone"` | exit 1 each; both S17 cases failed; then the first S17 case and #538's "owes a verifying round after the last round's settlement ..." failed; source restored |
| probe 4: `PYTHONDONTWRITEBYTECODE=1 python3 pr-check/skills/code-review/scripts/chain_check.py --baseline 2be8a492 --root <the scratch clone> --worktree` at the target | prints round 2's target behind HEAD at the resolution of `bf336b2e`, the gate behind HEAD at `5db36cb6`, and the inspection lapsed |
| probe 5: `if (rejected \|\| resolved \|\| ((fixed \|\| outside) && !small)` made `if (rejected \|\| ((fixed \|\| outside \|\| resolved) && !small)`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain.test.ts test/pr-check-gate.test.ts` | exit 1; 2 failed and 58 passed: the S8 case at its loop over the resolutions, "expected { is: 'inspection' ... } to deeply equal { is: 'round', round: 2 ... }", and the "each merge of the base" case of `pr-check-gate.test.ts`; source restored, `git status` clean |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain.test.ts test/chain-prompts.test.ts test/pr-check-gate.test.ts test/chain-settlement.test.ts` at the target | 4 files, 99 cases passed |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle-review.test.ts test/inspection-state.test.ts test/chain-inspection.test.ts` at the target | 3 files, 54 cases passed |
