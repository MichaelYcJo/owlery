# Review round 2: 1797778103-a-merge-git-cannot-finish-goes-to-the-crafter

```aicd
target: bdd90af8d, fixes 1d1a41432..bdd90af8d
```

This is a verifying round. It read round 1's record first, then issue #920 with its comment and `routing.md`. It then read the fix diff `1d1a41432..bdd90af8d` and the code that diff calls, and reached each answer of stage 1 before it opened the frame and the other records. The range holds no merge of the base: `origin/release/next` stands at `981dbb11e`, the base round 1 read. It holds the fix pass's commits `a9a8738a0` to `f9aa2528e`, the orchestrator's correction rows at `f9d2058ef` and `bdd90af8d`, and its close at `b399f2135`. The commit `17da30a52` after the target closes the `gaps.md` row of H3 and is not part of this round.

From round 1 the round carried coordinates only: where the hand-over's units stand (`daemon-merge-pass.ts`, `take-base.ts`, `daemon-chain-run.ts:391-396`, `daemon-bring-up.ts`), what the two review commands printed, and the search commands of finding 1. It re-ran finding 1's searches and finding 3's search, and re-derived every verdict below at the target.

The round's probe and break ran in a clone of its own at the target, with the worktree's dependency folders copied in. The orchestrator ran H3 in the worktree beside this round, so the round edited no file of the worktree but this record.

## Findings

### 1. The merge pass's rest on a usage hold is held by no case

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-merge-pass.ts:133`, `apps/desktop/test/daemon-merge-pass.test.ts`
evidence: read `apps/desktop/src/daemon/daemon-merge-pass.ts:96-135`, `apps/desktop/src/daemon/daemon-chain-stage.ts:234-235`, `apps/desktop/src/daemon/daemon-chain-run.ts:448`, `frame/design.md` A7; executed `grep -n -i "usage\|limit" test/daemon-merge-pass.test.ts test/merge-pass-stages.test.ts` in `apps/desktop`, which prints one comment of `merge-pass-stages.test.ts:165` and no case that holds a stage on a usage limit; executed the probe and the break under `## Probes`
recurs: round-1#3
```

Why it matters: A7 promises that a pass which ends at a usage limit, or which the hold stops before its session, leaves no merge under way, pushes nothing, and "rests as it does after any stage that ends at a usage limit". The line that keeps the rest is `if (error instanceof UsageHeld) throw error;` in `runMergePass` (`daemon-merge-pass.ts:133`). That is the function round 1's finding 3 named. Without that line, a usage hold on the pass would turn into a `ChainStop`. The chain would then stop with the hold's sentence and wait for a person, where it should rest with `waits: "usage"` and start again by itself once the window resets. The hold's turn would never start it again.

The round's probe shows that the code keeps the promise today. A daemon of the merge world, whose System default account holds a 5-hour value at 95%, started the chain on the conflict, and the hold stopped the pass's stage before its session. The probe read the chain rested with `waits: "usage"` and no stage listed, no merge under way, the head at the head before the merge, nothing pushed, and no prompt given to the crafter. The break of the line (`## Probes`) shows that no case of `daemon-merge-pass.test.ts` or `merge-pass-stages.test.ts` holds it: the suite's cases of the two files stay green, and only the probe fails. Under the break, the chain stopped with a sentence that says it goes on once the window resets, which it then would not do. `trail/phases/phase-2.md` lists no such case, and its mutation runs of `daemon-merge-pass.ts` leave this line alone. This is the *Regression test* row's `should` of the plugin's `skills/code-review/SKILL.md` *Probes and regression tests*. The orchestrator's question on H3 led the round here: the H3 change drops the feature `limits`, so H3 cannot show this path, and before the change H3 never promised to (see `## Confirmations`).

The case belongs in `apps/desktop/test/daemon-merge-pass.test.ts`. It is the probe's case, with the world's run folder given the account values that `daemon-usage-hold.test.ts#nearAccounts` writes:

```ts
// apps/desktop/test/daemon-merge-pass.test.ts
/** Two hours after the daemon's clock, when the case's 5-hour window resets. */
const RESETS = NOW + 2 * 3_600_000;

it("takes back the merge it left under way and rests the chain on the usage limit, with nothing pushed and no session started, where the hold holds the merge pass's stage (A7)", async () => {
  const w = await conflicting((cwd, prompt) => (mergesPrompt(prompt) ? resolves(cwd) : undefined));
  // System default's 5-hour window at 95%, which holds under the default threshold of 90%, as a session hands it over.
  writeFileSync(join(w.runDir, "accounts.json"), JSON.stringify({ nextId: 1, defaultId: 0, accounts: [], adding: [], systemLimits: [{ status: "ok", used: 0.95, resetsAt: RESETS, window: "five_hour", at: NOW - 60_000 }] }));
  const c = await w.start();
  const chain = await c.chain(w.a.id, "rested");
  expect([chain.waits, chain.resumesAt, chain.stages]).toEqual(["usage", RESETS, []]);
  expect([w.crafted, mergeUnderWay(w.a.worktree), head(w.a.worktree), w.pushed()]).toEqual([[], false, w.at, null]);
});
```

The file imports every name the case uses at the target. The case is shown red by the break this round ran, the line at `daemon-merge-pass.ts:133` removed.

```aicd
verdict: fixed 5fed4e0fd
answer: `c334f80cf` adds the case "takes back the merge it left under way and rests the chain on the usage limit, with nothing pushed and no session started, where the hold holds the merge pass's stage (A7)" to `apps/desktop/test/daemon-merge-pass.test.ts`, the paste-ready fix in the pass's own words: it reads the chain once it stops or rests, as the round's probe did, and asserts the state first, so the break fails at once on `stopped` against `rested` and not on the bound of a wait for `rested`. Seen red with `agentic mutate src/daemon/daemon-merge-pass.ts --replace 'if (error instanceof UsageHeld) throw error;' 'void UsageHeld;' --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-merge-pass.test.ts"`, run in `apps/desktop`, which printed `red: the cases failed against the mutation (exit 1) (44.0s)`, the new case alone failing, on `expected [ 'stopped', undefined, undefined, [] ] to deeply equal [ Array(4) ]`. The finding's `recurs:` line owes the class of `runMergePass`, read from its code at HEAD. It is entered at one place, the call in `daemon-chain-run.ts#ChainRunSubject.runChain` where the run left a merge under way, and its code tells no entries apart. Its ends: (1) the merge made and recorded with no question, held by "starts the chain on the conflict, leaves the merge under way for the crafter's pass"; (2) the merge made and the ruling after it, held by "has the orchestrator rule on a question the merge pass's answer asks"; (3) a stop the judgment in the stage's answer threw, rethrown as it came, held by "takes back a merge the pass made none of"; (4) a stage that failed before its answer (`StageStopped`), the merge taken back and the judgment after the stop, held by "takes back the merge where the pass's session failed with no answer"; (5) the usage hold before the session or a session that ended at the limit (`UsageHeld`, which one branch of the code takes for both), the merge taken back and the hold rethrown so the chain rests, held by the new case; (6) a stop before the answer that is no failure of the stage (`ChainStop`), the merge taken back and the chain stopped as by no stage's failure; (7) the daemon's close during the pass, with nothing taken back; (8) a prompt that could not be written, the merge under way taken back with no stage started. No case held 6, 7 or 8, and `5fed4e0fd` adds one for each to `apps/desktop/test/merge-pass-stages.test.ts`, under "the ends of the pass on a merge of the base that no daemon's case reaches", each calling the pass with the chain's stage given as a function that throws. Each was seen red in one call, `agentic mutate src/daemon/daemon-merge-pass.ts` with three `--replace` pairs and `--tests "node scripts/test-in-electron.mjs test/merge-pass-stages.test.ts"`, which printed `agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (16.5s)`: the stop made a `StageStopped` whatever it was turned 6 and 8 red, `uses.isClosed()` taken out of the rethrow turned 7 red on a stop that took the merge back, and the abort of a merge with no prompt taken out turned 8 red on `'a merge'` against `null`. No path showed a defect, and no mutant survived. The finding's evidence search, re-run at `5fed4e0fd`, now prints the new case's title, comment and assertion at `daemon-merge-pass.test.ts:172-182`, the file's header and the constant `RESETS`, beside the comment at `merge-pass-stages.test.ts:173`. `0c3390d57` adds to the changelog's bullet on the branch after the pass that a pass the usage limit holds or ends takes a merge under way back, and the chain then rests or stops as after any other stage the limit holds or ends. Runs, in `apps/desktop`: `node scripts/test-in-electron.mjs test/citations.test.ts test/file-sizes.test.ts test/daemon-merge-pass.test.ts test/merge-pass-stages.test.ts` at `5fed4e0fd`, 4 files and 42 cases passed; `test/daemon-merge-pass.test.ts` with `OWLERY_TEST_SLOW=1` at `c334f80cf`, 7 passed, and `test/merge-pass-stages.test.ts` with it at `5fed4e0fd`, 11 passed; `pnpm run typecheck` over the tree `5fed4e0fd` holds, exit 0. The suite whole, the typecheck and the documents' leg stay with the broad run, whose row of `gaps.md` stands open. A frame statement HEAD contradicts, named for the orchestrator: the paragraph of the hand-over in `docs/architecture.md` *Code runs the order, the orchestrator judges*, and its Korean edition, written from the design's `## Rule changes`, says that where a merge is still under way once the pass ends Owlery takes it back "and the chain stops", where a pass the usage limit held or ended rests or stops as A7 states.
location: `apps/desktop/test/daemon-merge-pass.test.ts`, `apps/desktop/test/merge-pass-stages.test.ts`, `agentory/threads/1797778103-a-merge-git-cannot-finish-goes-to-the-crafter/changelog.md`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the listing's sentence and every statement of it that round 1's list named now say "git cannot make alone", at `apps/desktop/src/daemon/daemon-merge-leaves.ts:56-72`. That covers the comments of `daemon-bring-up.ts:20` and `merge-leaves.ts:3-6`, `:29`, `:36` and `:81`, the cases and titles of `daemon-merge-leaves.test.ts` and `merge-leaves.test.ts`, and both phrases of `docs/architecture.md:546` and `docs/architecture.ko.md:546`. Finding 1's two searches, re-run at the target, print no statement of the listing. The first prints `inspection-state.test.ts:172` and `docs/architecture.md:160` and `:531`, each of which states another fact, and the second prints nothing. A wider search, `git grep -n -l -e "fewest merges" -e "merges by hand" -e "merge by hand" bdd90af8d -- .`, prints the files the fix changed and the records of #684's own work item and of this one, none of them a reader of the sentence. The sentence names no owner of such a merge, so it holds on a route that hands the merge over and on one that does not. The class is the statements of one sentence, and the fix reached each. The search is a sample of spellings (contract rules 12 and 19). The fix pass's red claim, `agentic red` over `test/daemon-merge-leaves.test.ts`, is read as a claim: the four cases it names compare the whole sentence, so reading settles that they fail on the old words.

```aicd
confirms: round-1#2
```
What holds: the rejection's reasoning holds at the target. `chain-turn.ts:248` gives `hands: true` only at the step `cleared` of a run whose start named a base. The only start that names a base is the bring-up, which first asks `handsMergeAt` at the pull request's head (`daemon-wiring-pull-request.ts:25-28`, `daemon-merge-pass.ts:45-55`). The step stays `cleared` only while every path after the cleared commit is a closing record, so `routing.md` and the work item's workflow read the same at the pull request's head and at the worktree's head. Both reads give `handsOver` the same `review` and the same skeleton (`chain/failed-gate.ts:37-39`). The second read at `daemon-chain-run.ts:392` can differ only where the Owl Chain's workflow from the app's bundle changes between the two reads, which no commit can cause. A case that reached it would need the bundle swapped, which the close names. The finding asked for a case under a precondition, and that precondition does not hold, so the rejection stands. Whether the line should go is the orchestrator's, as the close says. The line costs one read and is no defect.

```aicd
confirms: round-1#3
```
What holds: the case at `apps/desktop/test/daemon-merge-pass.test.ts:132-141` has the crafter's answer ask one question beside its account, and asserts the stages `fix-pass 1`, `ruling 1`, `round 2`, `gate 2`, `inspection 2` and `pull-request 2`, all finished. It also asserts that the record of decisions at the head holds the ruling `answered` by the orchestrator, as a list of one. The world's record of decisions holds no decision before the run (`chain-roles.ts:352`), so the list's one entry is the ruling. The fix pass's two mutants, the call removed and the call under `round + 1`, change the stage list the case compares whole. Reading settles that each is red, so the round ran neither again. Finding 3's search, re-run at the target, now prints the case's `askBlock` line. The fix replaced no mechanism and is no fix of a race, and no `recurs:` line stood on the finding, so the fix owed no further list.

```aicd
confirms: round-1#4
```
What holds: the correction row committed at `f9d2058ef` opens with the correction row's words. It corrects *Scope* item 4 and row 15 of *Alternatives considered*: `take-base.ts` holds `handedUnderWay` and `takeBackHanded` beside the merge that leaves a conflict under way. The code at the target places them there (`take-base.ts:123-162`), and `daemon-chain-start.ts` calls them. The build stands as the corrected frame places it.

What matched: the fix diff keeps what worked before. The listing's sentence changes words and no condition, `listingSays` decides as it did (`daemon-merge-leaves.ts:66-72`), and its callers in `daemon-bring-up.ts` are unchanged. The new case of finding 3 adds no code. The other edits of `src` are comments.

What matched: the change to H3 (`apps/desktop/test/role-session-merge.test.ts:75-78`, `:135-136`, `d1fe35b0a`) hides nothing A11 or H3 asks the case to show. The adapter's feature `limits` is read in three places. Two are in the chain's stage: the hold before a stage (`daemon-chain-stage.ts:331`, `usage-hold.ts#usageHold`) and the reading of a session that ended at the limit (`daemon-chain-stage.ts:282`, `usage-hold.ts#limitEnd`). The third is the flag the accounts message hands the window (`daemon-accounts.ts:392`). A11 asks for a real crafter's resolution, the record, the round's prompt and a real proofer's record, and states nothing about a usage limit. With the feature dropped, a session that still hits the limit ends as a failed stage, and the chain stops. The case then fails on its assertions of the merge or the round, and the printed chain names the sentence. The new assertion that the chain did not rest comes first and quotes the chain's sentence, so the rest at `1d1a41432` that the commit message names would now fail with its cause. What the change gives up is the hold's protection of the person's share during the run, which the comment at `:75` states as the run's choice. The run spends the person's usage only when the orchestrator or the person starts it. The usage-limit path of the merge pass is held by no fake case either, which is finding 1. The H3 change did not cause that gap.

What matched: the seams of the fix diff are broken by the fix pass's own claims, which are read as claims: the sentence of the listing (`agentic red`, four cases) and the call of the ruling (`agentic mutate`, two mutants). The H3 change is a case the suite does not run, and no break applies to it. The round's own break is the usage line of finding 1, a unit the fix diff does not change.

The docstring of `listingSays` (`daemon-merge-leaves.ts:62-64`) says the bring-up hands a merge to the crafter "where the route takes review rounds". The hand-over also needs a skeleton with a fix pass and the daemon's chain (`chain/failed-gate.ts:37-39`). The docstring is read by the next person who edits the function and by no party at a step, so the round opens no finding on it.

`node scripts/file-sizes-notice.mjs --grew origin/release/next`, run at the target, names the same two files at the same counts as at round 1's target: `daemon-chain-run.ts` at 938 lines and `record-blocks.ts` at 822. The fix diff changes neither file, so no line is new to this round, and round 1's two `One subject:` lines stand on files that have not changed.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, run at the target, prints the three lines round 1 judged and no other. The `gated` line now names `role-session-merge.test.ts:53` in place of `:51`, because the H3 change added two lines to the file's header comment. It is the same `describe.skipIf(!MERGE_RUN)` round 1 judged. The case finding 3's fix added prints no line.

## Nits

| What differs | Location |
|---|---|
| The correction row committed at `bdd90af8d` says the listing names the merges "git cannot make alone, which this work hands to the crafter". This work hands such a merge over only on a route with review rounds and a skeleton with a fix pass, and the listing names the merges on every route | `frame/plan.md` *Judgments of the run* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| A11 and both of the issue's *Done when* items with real sessions at the target: the run of H3, which ran beside this round and which this round did not start. Commit `17da30a52`, after the target, closes its row on that run | `gaps.md` `## Not verified`, the row of H3 | the orchestrator |
| The whole suite, the typecheck and the documents' leg at the target. The phases and the fix pass label them unverified, and this round ran none of them | `gaps.md` `## Not verified`, the first row | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_merge_usage_hold.test.ts`, in `apps/desktop` of a clone at `bdd90af8d`. The probe moves the merge world into conflict (`merge-pass-world.ts#movedIntoConflict`), writes System default's 5-hour value at 95% to the run folder's `accounts.json`, starts the daemon and waits for the chain to stop or rest | passed. The chain rested with `waits: "usage"` and the hold's sentence, and listed no stage. No merge was under way, the head was the head before the merge, nothing was pushed, and the crafter was given no prompt |
| `agentic mutate src/daemon/daemon-merge-pass.ts --replace 'if (error instanceof UsageHeld) throw error;' 'void UsageHeld;' --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-merge-pass.test.ts test/merge-pass-stages.test.ts test/test_tmp_merge_usage_hold.test.ts"`, in `apps/desktop` of the same clone | red only by the probe: `daemon-merge-pass.test.ts` and `merge-pass-stages.test.ts` passed, 14 cases, and the probe failed. The chain stopped where it had rested, with "The chain stopped: The chain waits for the usage limit of System default: 5-hour limit at 95%. It goes on once it resets, at 10:05; the crafter's pass on the merge of `origin/release/x` at d03f64c, which stopped in conflict at `feature.txt`, ended so: the merge was still under way, and Owlery took it back." The file was restored, and the clone's status held the probe file alone |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, at `<root>` | named `apps/desktop/src/daemon/daemon-chain-run.ts` at 938 lines (930 at the merge base) and `apps/desktop/src/daemon/record-blocks.ts` at 822 (771) |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, at `<root>` | printed `gated` at `role-session-merge.test.ts:53`, `paired` of `gate-failure-record.test.ts:72` and `merge-record.test.ts:75`, and `unreached export merge-pass-world.ts:26 TITLES` |
