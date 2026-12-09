# Review round 1: 1796778497-the-daemons-decisions-on-the-chains-judgments-are-tested-through-a-running-daemon

```iadd
target: ce71d788 against origin/release/v0.6.0
```

The round read the branch against `origin/release/v0.6.0` at `3be55d5d`, the merge base. It read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and both phase records, each whole at `ce71d788`. No earlier round stands, so nothing is carried from one. The orders O1 to O8 and the wiring tables W1 to W38 and V1 to V27 are the phase records' claims. This round re-derived the order of effects by reading the code before and after, and it re-ran one class of the wiring account as a probe. It did not re-run the phases' 68, 18, 10 and 7 mutants (`## Not judged`).

## Findings

### 1. The handing of Owlery's follow-up findings to the reading of the orchestrator's settlement is read by no daemon case, and no record names it for #1074

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796778497-the-daemons-decisions-on-the-chains-judgments-are-tested-through-a-running-daemon/changelog.md:10`, `agentory/threads/1796778497-the-daemons-decisions-on-the-chains-judgments-are-tested-through-a-running-daemon/trail/phases/phase-2.md:132`, `agentory/threads/1796778497-the-daemons-decisions-on-the-chains-judgments-are-tested-through-a-running-daemon/gaps.md:14`, `apps/desktop/src/daemon/daemon-chain-run.ts:640`
evidence: executed `agentic mutate apps/desktop/src/daemon/daemon-chain-run.ts --cwd apps/desktop --timeout 1200 --tests "node scripts/test-in-electron.mjs test/chain-judgments.test.ts test/chain-handover.test.ts test/chain-inspection.test.ts test/chain-handover-cut.test.ts --bail=1" --replace "settlementOf(answer, asked, settlementOffers(why), followUp), owlery)" "settlementOf(answer, asked, settlementOffers(why), []), owlery)" --replace "settledWhole(settlementOf(answer, asked, settlementOffers(why), followUp), owlery)" "settledWhole([], owlery)"` in a clone of `ce71d788`; `git grep -n -F "settlementOf" -- agentory/threads/1796778497-the-daemons-decisions-on-the-chains-judgments-are-tested-through-a-running-daemon`; read `apps/desktop/src/daemon/chain/settlement.ts:180-197`
```

Why it matters: phase 2 moved where `runSettlement` takes its values. Before, `followUpsOf` gave the follow-up findings. Now `settlementSplit` gives them, and `daemon-chain-run.ts:640` hands its `followUp` to `settlementOf` as the fourth argument. `settlementOf` uses that list to refuse an answer that settles a `should` Owlery already settled `follow-up` (`chain/settlement.ts:190`). Without the list, the same answer is refused with another sentence (`chain/settlement.ts:191`). Phase 2's H3 mutated the split's handing to the prompt (V19) and of `asked` to the reading (V20), but not this one. Its list of handings it did not mutate (`phase-2.md:132`) does not name it either.

This round ran the mutant that hands `settlementOf` an empty list over the four daemon files of the phase's rows. It survived. A second mutant, which drops the orchestrator's part from `settledWhole`, was red. That second handing is also absent from H3's tables and from the list, and it is pinned. The surviving one is a place of #1074's class. `frame/design.md` H3 has the phase record name such a place, and `gaps.md` `## Not done` is where the crafter handed the orchestrator its lines for #1074. Neither names this one. `changelog.md:10`, which `agentic pr-body` copies into the pull request body, says that "the wirings that survived at both trees are places of #1074's class ... and each phase record's *H3* names them". A reader who acts on that sentence files #1074's lines from the H3 tables and misses this place.

Only the commit was run. The base was not, so "at both trees" is read and not executed here. At `4d507bab` the line hands the `followUp` of `followUpsOf` to the same argument, and the four daemon files are byte-identical at both trees (`phase-2.md:33`), so the base's result should be the same. The search `git grep -n -F "settlementOf"` over the work item's records printed only `frame/design.md:53` and `frame/design.md:79`, and neither names this handing. That search is a sample: a sentence naming the handing in other words escapes it.

The fix names the place in each record the orchestrator and #1074 read. It adds no daemon case, since #1074 holds the class (`gaps.md:12`).

```markdown
<!-- trail/phases/phase-2.md, H3: a row after V27 -->
| V28 | Owlery's follow-up findings handed to the reading of the orchestrator's answer (`settlementOf`'s fourth argument) | not run; read as the commit's | survived (proofer's round 1, executed) |

<!-- trail/phases/phase-2.md:132, the list of handings not mutated, gains its last item -->
... and `settlementWhy`, `workItemCost` and `settlementOffers` in `runSettlement`, unchanged and handed no value the split gives. Round 1 mutated the split's `followUp` handed to `settlementOf` (V28), which survived, and the orchestrator's part handed to `settledWhole`, which was red.

<!-- gaps.md:14, the paragraph's first sentence -->
Phase 2's hand mutants found three more that no case of the same four files read at the phase's base or at its commit: V4, V5 and V13 of `trail/phases/phase-2.md` *H3*, the run's state `judged` handed to the act and kept after a yes, V5 being phase 1's W5 measured again, and the stop no turn reaches. Round 1 found a fourth at the commit, V28, Owlery's follow-up findings handed to the reading of the orchestrator's settlement.

<!-- changelog.md:10, the last sentence -->
The wirings that survived at both trees are places of #1074's class, the run's state `judged` and Owlery's follow-up findings handed to the reading of the settlement among them, and each phase record's *H3* names them.
```

```iadd
verdict: fixed 0a25644b
answer: The handing is named in each record the finding locates, and no daemon case was added, since #1074 holds the class. `trail/phases/phase-2.md` H3 holds a V28 row after V27; its base cell records the counterpart this pass ran at `4d507bab`, `settlementOf(answer, asked, settlementOffers(why), followUp)` handed `[]` in place of `followUp`, through `agentic mutate` with `--bail=1` over `chain-judgments.test.ts`, `chain-handover.test.ts`, `chain-inspection.test.ts` and `chain-handover-cut.test.ts` in phase 2's `git clone --no-local` of `4d507bab` with the worktree's `node_modules` linked in, which printed `SURVIVED` in 118.4 s, so "at both trees" now stands executed; its commit cell cites the round's probe at `ce71d788`, whose `daemon-chain-run.ts` and four daemon files equal `be1e5443`'s (`git diff --stat be1e5443 ce71d788` over them printed nothing). The paragraph after the table names V28 as a place of #1074's class. The list of handings left unmutated gains a sentence naming the `followUp` handed to `settlementOf` (V28, survived) and the orchestrator's part handed to `settledWhole` (red in the round's probe). `gaps.md` `## Not done` names V28 beside V4, V5 and V13. `changelog.md`'s bullet on the daemon's cases names Owlery's follow-up findings handed to the reading of the settlement among the places, and that the review's first round found it. The paste-ready text was written in the pass's own words where it read "not run; read as the commit's" for the base, which this pass ran, and "at the commit" in `gaps.md`, which now reads at both trees. The two sentences the round's `## Confirmations` named as saying more than the tree, both phase 2's and so the crafter's, were corrected in the same commit: `phase-2.md:5` and the paragraph of "Each new case seen red" now say that `be1e5443` added one assertion, with its comment, to the existing case "owes the pass where the gate owes nothing", and the paragraph on the stop no turn reaches now says the case holds only while `gateBefore` calls `folds.find` exactly once. `e949c164` corrected the same claim in `changelog.md:9`. The V28 mutant this pass ran is a measurement of the base and no mutant of this fix, which changed no code. Re-run after the last fix commit, `git grep -n -F "settlementOf" -- agentory/threads/1796778497-the-daemons-decisions-on-the-chains-judgments-are-tested-through-a-running-daemon` printed `frame/design.md:53` and `:79`, which state `settlementOf`'s reading and not the handing, `phase-2.md:129` and `:133`, which name it now, and `round-1.md`'s own lines. `node apps/desktop/scripts/tests-reading.mjs` over the three changed records listed no test file.
```

## Confirmations

What matched: the order of effects in each of the five methods that now call `ChainRunSubject.recordJudgment` (`daemon-chain-run.ts:768-782`), read against the base's methods in `git diff origin/release/v0.6.0...HEAD -- apps/desktop/src/daemon/daemon-chain-run.ts` (read).

- `runConvergence` and `runFold` write one decision, stop with the same sentence where it is not written and take nothing back. They commit `[RECORD_FILE]` under the same subject with `{ refused, left }`.
- `recordUnconverged` commits with no stage, as before, since an `undefined` stage takes `chainCommit`'s default `{}`. It takes back `{ decisions: [id], steps: [] }` where the commit fails.
- `recordSettlement` keeps the read at the head and `withSettlementCloses` before any write (O8). It writes the decision, then the step. A step that is not written takes back the decision alone. Then it commits `[round record, RECORD_FILE]` with `{ ...stage, write }` and takes both back where the commit fails. `closes(written)` runs before the commit starts and outside its `.catch`, as `closed(written.id)` did.
- `runRuling` writes each ruling in turn and takes back none where a later one fails. It takes the writes back on a failed commit for the inspection alone. Its subject and its stage's round match the base's for each caller (`daemon-chain-run.ts:357`, `:365`, `:372`, `:387`, `:846`). The role `rulingStage` gives matches the role each caller passed at the base.

`settlementRecord` now runs `chainBranch(item)` and `followUpStep` before the read at the head, where the base ran them after the decision was written. `followUpStep`, `settlementDecided`, `settlementGrounds` and `settlementHeavy` throw nothing (read: `chain/settlement.ts`, whose throws stand at lines 185-195 and 308 alone). `chainBranch` throws only where the item has no branch, and `turnStands` refused that item at the top of the same turn (`chain-turn.ts:134`, `daemon-chain-run.ts:311-314`). So the earlier call changes nothing a run reaches (read).

What matched: `fixPassAct` (`chain-turn.ts:274-284`) gives the act `runChain` decided inline at the base: `judged === step.round` handed as a boolean, the reframe's `find` over the same `folds`, the stop's sentence word for word, and `passedBefore` in the pass's arm alone. `runChain` sets `judged = owed.judged`, which is `step.round` (read).

What matched: `passFails` (`chain/answers.ts:389-393`) keeps the base's two conditions in their order, and `runFixPass` throws inside the record's callback after the commit (`daemon-chain-run.ts:536-537`) (read).

What matched: A2. The four `logic` files ran in the launcher under the layer's guard and passed. `judgment-records.test.ts` had 10 tests, `chain-turn.test.ts` 30, `chain-settlement.test.ts` 23 and `chain-answers.test.ts` 28. The import took 1.0 s in all against a budget of 5.0 s a file (executed).

What matched: `node apps/desktop/scripts/citations.mjs` exited 0 at `ce71d788` (executed).

What matched: `## Rule changes`. The `from` of this design is #1051's `to` word for word, which takes #1050's `to` as its `from`. These are the three designs at the target that change that line (read: `agentory/threads/1796730552-83-process-and-built-app-files-were-never-read-case-by-case/frame/design.md:416-425`, `agentory/threads/1796737153-the-daemons-decisions-on-the-pull-request-are-tested-through-a-running-daemon/frame/design.md:183-192`). `docs/architecture.md:451` still holds #1050's `from`, and the settle applies the three in merge order. The framer's run of `rule_changes.py` (G8) was not run again.

What matched: H1 for both phases. Every G5 row is `kept`, and the four daemon files changed by the header comment of `chain-judgments.test.ts` alone (read: `git diff --stat origin/release/v0.6.0...HEAD`).

What matched: the closing memo's `## Not verified` rows name the orchestrator for the broad gate, and the settle for `## Rule changes`, as each phase's *Verified by* cell gives them (read).

File length: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so it named no file to judge (executed). `daemon-chain-run.ts` stands at 858 lines, past the guide. It held 863 before phase 1 and the work shrank it, so the notice does not name it.

Records that claim more than ran: the one this round found is finding 1's `changelog.md:10`. Two other sentences differ from the tree without claiming a run, and they are phase records' accounts of the build, which no later step acts on. `phase-2.md:5` says that `be1e5443` "added one case to `chain-turn.test.ts`". It added two lines to the existing case "owes the pass where the gate owes nothing", and the file holds 30 cases at both `63dcc75b` and `be1e5443` (executed: `git show be1e5443`, and a count of `it("` at the base and at HEAD). The stop arm of `fixPassAct` has its case only through a `Proxy` whose second `find` answers nothing (`chain-turn.test.ts:336-337`). That case holds the arm *Scope* item 2 names. Its pin depends on `gateBefore` calling `folds.find` exactly once, which the case's comment says.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The phases' mutation counts for the new functions (68 of 68 red; 16 of 18, 10 of 10 and 7 of 7) and the hand mutants W1 to W38 and V1 to V27 at base and commit, which this round read and did not run again | `agentory/threads/1796778497-the-daemons-decisions-on-the-chains-judgments-are-tested-through-a-running-daemon/trail/phases/phase-1.md:81-154`, `agentory/threads/1796778497-the-daemons-decisions-on-the-chains-judgments-are-tested-through-a-running-daemon/trail/phases/phase-2.md:72-132` | the inspector |
| Finding 1's mutant at the base `4d507bab`, which this round did not run | `apps/desktop/src/daemon/daemon-chain-run.ts:640` | the fix pass |
| The suite, the typecheck and the built-app files over the merged tree, labelled `unverified` here and not run by this round (contract rule 2) | the work item's tree at `ce71d788` | the orchestrator, at the broad gate |

## Probes

| Command | Result |
|---|---|
| `agentic mutate` of `apps/desktop/src/daemon/daemon-chain-run.ts`, two `--replace` pairs over the four daemon files, as finding 1's `evidence:` line gives it, in a `git clone --no-local` of `ce71d788` with the worktree's two `node_modules` folders linked in | baseline passed in 110.3 s; mutant 1, an empty `followUp` handed to `settlementOf`: SURVIVED in 103.8 s; mutant 2, the orchestrator's part dropped from `settledWhole`: red, exit 1, in 63.8 s. `git status --porcelain` of the clone named only the two links after it |
| `node scripts/test-in-electron.mjs test/judgment-records.test.ts test/chain-turn.test.ts test/chain-settlement.test.ts test/chain-answers.test.ts` in the clone's `apps/desktop` | `Test Files  4 passed (4)`, `Tests  91 passed (91)`, each under `logic`, exit 0 |
| `node apps/desktop/scripts/citations.mjs` in the worktree | exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` in the worktree | names no file, exit 0 |
