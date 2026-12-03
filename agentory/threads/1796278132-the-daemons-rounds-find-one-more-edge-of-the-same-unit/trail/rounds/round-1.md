# Review round 1: 1796278132-the-daemons-rounds-find-one-more-edge-of-the-same-unit

```iadd
target: 5382235c against origin/release/v0.3.4
```

The round read the work item's own commits since `b4e6d211`, the frame's reading: `47e03863` (the build) and the record commits `6bcc4cf2`, `e7aa6b12` and `17ac8c9a`. `5382235c` merges `origin/release/v0.3.4` (#495's version move and documents, #722's and #721's roadmap and screenshot list). Its diff against its first parent touches no file of this work item's diff, and the round held the work item's records against the merged tree: the two sections `## Rule changes` writes into stand at `docs/architecture.md:338` and `docs/architecture.ko.md:338`, and *Overlap with the release* names #495 as merging first, which the merge shows. This is the first round, so no fact was carried from an earlier one. The frame's G3 callers were derived again with `git grep -n "fixPassPrompt\|fixPassStage\|recurrencesOf" -- apps/desktop/src`.

## Findings

### 1. The guards that keep the count from looping on a bad `recurs:` chain are held by no case that turns red

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/chain.test.ts:701-708`, `apps/desktop/src/daemon/chain/recurrences.ts:46`, `apps/desktop/src/daemon/chain/recurrences.ts:49`
evidence: executed `node scripts/test-in-electron.mjs test/chain.test.ts test/test_tmp_recurrences.test.ts` in `apps/desktop` of a clone at 5382235c, once with `from = at;` deleted at `recurrences.ts:49` and once with `at < from` made `at <= from` at `recurrences.ts:46`; read `agentory/threads/1796278132-the-daemons-rounds-find-one-more-edge-of-the-same-unit/trail/phases/phase-1.md` (the mutation paragraph)
```

Why it matters: scenario S5 promises that a `recurs:` chain naming something no earlier record holds makes the count neither fail nor loop. Such a record can reach the count, because the pull request check reads only the line's shape (`frame/design.md` G5) and a record can be committed outside the daemon's writer. Two guards in `recurrencesOf` keep that promise. `at < from` at `recurrences.ts:46` follows a reference only to an earlier round. `from = at` at `recurrences.ts:49` moves that bound back at each step. No case of `chain.test.ts` turns red when either guard is removed:

- With `from = at;` deleted, all 53 cases of `chain.test.ts` pass (executed). Under that mutant, an earlier record that names a later round has its target counted as an "earlier" finding of the unit. Two earlier records that name each other make the loop run forever, and the daemon's fix pass then never gets its prompt. Phase 1's record says 6 of its 7 mutants of `recurrences.ts` turned red. None of the mutants it names removes this step.
- With `at < from` made `at <= from`, the S5 case's arm `recurs: round-2#1` names its own finding and the loop never ends. Phase 1's record says this mutant gave no verdict: its run timed out at 300 s. A synchronous loop is not ended by vitest's per-case timeout. So a regression of this guard hangs the whole file's run and shows no failing line that names the guard (contract rule 15). The S5 case's other arms (`round-1#9`, `round-5#1` and the round-3 lines) end under the mutant either way, so they do not hold the guard.

The probe `test_tmp_recurrences.test.ts` showed that a case can hold each guard and still end. A reference to another finding of the line's own round fails under `at <= from` (`expected … unread: "round-2#2"`, received `earlier: ["round-2#2"], unread: null`). A forward reference from an earlier record fails under the deleted `from = at` (received `earlier: ["round-2#5", "round-1#4", "round-2#3"], unread: null`). Both pass against the code at the target. The two new assertions must come before the S5 case's `for` loop. Under `at <= from` that loop hangs on its self-reference arm, and a failing assertion before it ends the case red first.

```ts
  it("stops a chain at a line that names no finding an earlier record holds, a round not earlier than the line's own, or a round no record holds, and still names the finding with the earlier findings reached before it (S5)", () => {
    // Another finding of the line's own round is no earlier finding (`at < from`). This stands before the self-reference arm below, which loops where that guard is gone.
    expect(recurrencesOf([ROUND_1, record(2, [1, 2], { 1: "recurs: round-2#2" })], 2, [1, 2])).toEqual([{ finding: 1, earlier: [], unread: "round-2#2" }]);
    // An earlier record committed outside the daemon's writer that names a later round stops the chain at that line, since each step lowers the bound (`from = at`), so two earlier records that name each other cannot loop either.
    expect(recurrencesOf([record(1, [4], { 4: "recurs: round-2#5" }), record(2, [3, 5], { 3: "recurs: round-1#4" }), record(3, [1], { 1: "recurs: round-2#3" })], 3, [1])).toEqual([{ finding: 1, earlier: ["round-1#4", "round-2#3"], unread: "round-2#5" }]);
    expect(recurrencesOf([record(1, [4], { 4: "recurs: round-2#3" }), record(2, [3], { 3: "recurs: round-1#4" }), record(3, [1], { 1: "recurs: round-2#3" })], 3, [1])).toEqual([{ finding: 1, earlier: ["round-1#4", "round-2#3"], unread: "round-2#3" }]);
    for (const [line, unread] of [["recurs: round-1#9", "round-1#9"], ["recurs: round-2#1", "round-2#1"], ["recurs: round-5#1", "round-5#1"]] as const) {
      // … the case's lines from here on, unchanged
```

The third new assertion is the cycle itself. It passes at the target, and it hangs under the deleted `from = at`. The second assertion turns that mutant red before the third one runs. The fix changes the test file alone, and the code at `recurrences.ts:46` and `:49` stays as it is.

```iadd
verdict: fixed 7028200b
answer: The finding holds, and the fix pass applied the paste-ready fix after reading it against `frame/design.md` S5 and the code of `recurrencesOf` at HEAD: the three assertions stand before the S5 case's `for` loop in `apps/desktop/test/chain.test.ts:702-707`, in the record's order, with the values the record gives. The pass changed one comment and added one. The proofer's second comment said the cycle cannot loop, and that comment now stands over the cycle's own assertion. The comment over the forward reference says that it stands before the cycle, which loops where `from = at` is gone. The fix adds no unit, since a case of a test file is none (`fix-pass.md` *A fix that needs a unit the frame does not name waits for the fold*). It replaces no mechanism and touches no finding with a `recurs:` line, so neither of those lists is owed. Mutants (executed), each in about a second and none hanging: `agentic mutate src/daemon/chain/recurrences.ts --replace "at < from ?" "at <= from ?" --replace "from = at;" "" --tests "node scripts/test-in-electron.mjs test/chain.test.ts"` in `apps/desktop` gave `2 mutants, 2 red, 0 SURVIVED, 0 with no verdict`. Each mutant was then run alone, with the test output kept: `at <= from` failed at `test/chain.test.ts:703` (the same-round assertion, received `unread: null`), and the deleted `from = at;` failed at `test/chain.test.ts:705` (the forward reference, received `unread: null`), so the case ends red before the cycle at `:707` runs. Narrow set (executed, scoped; the suite stays `unverified` until the orchestrator's broad gate, contract rule 2): `node scripts/test-in-electron.mjs test/chain.test.ts`, 53 passed; `pnpm --filter @owlery/desktop run typecheck`, exit 0; `pnpm --filter @owlery/desktop run test:unit`, exit 0, 199 files passed and 2 skipped, 3520 cases passed and 5 skipped. `test:app` and the run on the real path were not taken, since the fix changed no path under `apps/desktop/src/` or `apps/desktop/role-bundle/` and no path the built `chain.js` holds. The read of the range: `agentic range agentory/threads/1796278132-the-daemons-rounds-find-one-more-edge-of-the-same-unit --from 5382235c --out <scratch>/range.txt --fix-pass`, 184 lines, 0 hunks cut at the bound, read whole: this record as `f7aa705c` committed it, the hunk of `chain.test.ts`, `gaps.md` and `changelog.md` whole at HEAD. `routing.md` and the three frame files hold no hunk in the range, so nothing in them was printed. Nothing at HEAD contradicts `gaps.md`, `changelog.md` or the phase record, and what ships is unchanged, so neither the changelog fragment nor `gaps.md` changes.
```

## Confirmations

What matched: *Scope* item 1. `readRoundRecord` gives each finding its `recurs:` reference, or null where the block holds none (`apps/desktop/src/daemon/round-record.ts:293`, `:304`). A record of an earlier release with no such line reads as before: finding 3 of the extended case in `apps/desktop/test/round-record.test.ts` reads null. The case passed (executed), and so did the comparison with the check's Python reader in that file.

What matched: *Scope* item 2 and scenarios S6 and S7. `references` holds all four lines for the check of what a line names, and `answering` holds `confirms:`, `reopens:` and `regression:` alone for the check of the closed findings a verifying round owes a line (`apps/desktop/src/daemon/chain/answers.ts:163-171`, `:207`, `:215`). The new case of `apps/desktop/test/chain-answers.test.ts` covers each arm: the first record, a round that is no earlier record, a missing finding, a deferred finding taken, a closed finding named by `recurs:` alone refused, and `recurs:` beside `regression:` or `reopens:` taken. It passed (executed). Phase 1's record says the S7 assertion was shown red by the mutant `answering` to `references`. That mutant is the guard the assertion names.

What matched: *Scope* item 3, the subject in a module of its own (`plan.md` A8). `apps/desktop/src/daemon/chain/recurrences.ts` is a pure reading: it imports a type alone, reads no file, and stores nothing. `build-stages.ts:375` calls it once, which is wiring. The text of a prompt line, `recurrenceLine` at `apps/desktop/src/daemon/chain/prompts.ts:116-121`, is the prompt's own subject. No count logic was added to another subject's file.

What matched: *Scope* item 4, H2 and S8. `fixPassStage` builds the count from `standing.rounds` at each call (`apps/desktop/src/daemon/build-stages.ts:375-376`). `fixPassStage` is called by `chain-command-stages.ts:251` (a pane's `owed`) and `daemon-chain-run.ts:512` (the daemon's chain), and nothing else builds a fix pass's prompt (executed, the `git grep` in the opening paragraph). The prompt's lines stand below `- Its open findings:`, in the order of the findings' numbers. Each line names the earlier findings oldest first and the unit's count, and the lines cite the heading that `fix-pass.md` holds (`RECURRING_UNIT_SECTION`). The chain test passed (executed).

What matched: scenarios S1, S2, S3, S10 and S11 in the cases of `apps/desktop/test/chain.test.ts:668-700`, which passed (executed). S10 also holds on the real path: a settlement's `reject` and `defer` write close blocks into the record (`apps/desktop/src/daemon/chain/settlement.ts:221-224`), and `step.open` holds only findings with no close (`apps/desktop/src/daemon/chain/step.ts:377`), so a finding a settlement closed is no longer passed in as open.

What matched: S4. A record whose open findings carry no `recurs:` line gives the prompt line for line as before. The case in `chain.test.ts` holds this, and the existing line-for-line case of `apps/desktop/test/chain-prompts.test.ts` still passes (executed).

What matched: H1 and H3, read word for word. The paragraph `apps/desktop/role-bundle/skills/code-review/SKILL.md` adds under *Earlier rounds* and the section `## A finding whose unit recurs owes the unit's whole class` of `apps/desktop/role-bundle/skills/implement/fix-pass.md` state the handovers' clauses, read against `frame/design.md` *Data & interfaces*. The form, the template and `agents/crafter.md` step 9 name the line as *Scope* items 5 and 6 ask (S12, S13). `apps/desktop/test/role-bundle.test.ts` passed (executed).

What matched: S9, read. The grammar has taken the line since release 0.3.2 (`apps/desktop/src/daemon/record-blocks.ts:164`), and the count is read again from the committed records at each pass with nothing stored, so an older build or an interrupted pass gives the prompt from the same records.

The run on the real path that the *Verified by* cell gives the build is labelled `executed` in `trail/phases/phase-1.md`: the built `chain.js`'s `owed`, run once with a `recurs:` line and once without. The round read that label as a claim and did not repeat the run. `gaps.md` says the phase took every run the cell names. The phase record shows no label for the cell's `typecheck`, `test:unit` or `test:app`. The broad gate runs all three before the inspection, so nothing the row's reader does changes, and the round opens no finding on it.

`apps/desktop/test/role-bundle.test.ts` grows from 843 to 867 lines. That is past the guide of 800 in `scripts/file-sizes.mjs` and under its limit of 1,000. The `chain_check.py` run printed no `File length` notice for it. The file holds one subject, the role bundle's text in the tree.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate (the whole suite, the typecheck and the built-app files, `role-bundle-app.test.ts` among them), which this round did not run (contract rule 2): the suite is `unverified` | `agentory/config.json` `Broad gate` | the orchestrator |
| The daemon's own chain on a fix pass with a `recurs:` line (S8), which spawns agents and was read, not run | `apps/desktop/src/daemon/daemon-chain-run.ts:512` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/chain.test.ts test/chain-answers.test.ts test/round-record.test.ts` in `apps/desktop` of a clone at 5382235c | 3 files, 88 cases passed |
| `node scripts/test-in-electron.mjs test/role-bundle.test.ts test/chain-prompts.test.ts`, same clone | 2 files, 54 cases passed |
| `node scripts/test-in-electron.mjs test/test_tmp_recurrences.test.ts`, the probe's three cases (a reference to another finding of the line's own round, a forward reference from an earlier record, a cycle between two earlier records) against the code at the target | 3 passed |
| the same with `test/chain.test.ts`, `from = at;` deleted at `recurrences.ts:49`, the cycle case skipped | `chain.test.ts` 53 passed; the probe's forward-reference case failed, received `earlier: ["round-2#5", "round-1#4", "round-2#3"], unread: null` |
| the probe alone, `at < from` made `at <= from` at `recurrences.ts:46` | the same-round case failed, received `earlier: ["round-2#2"], unread: null`; the other two passed |
