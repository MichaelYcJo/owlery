# Phase 2: 1797902739-a-should-goes-to-an-issue-unless-its-fix-is-small

## What this phase found

**Choices the frame left to the build:**

- A weighing has the shape of a settlement (`chain/step.ts`, `Weighing`). `chain/should-weighing.ts` holds the prompt, the reading of the answer and the decision's sentence. The list of findings in that sentence, the grounds, the close blocks, the filing step and the check that a decision stands are the settlement's own functions in `chain/settlement.ts`, so neither file carries a copy. `judgment-records.ts` builds both records with one private function.
- The prompt names the bound of the key `Small change` as the branch's head holds it, says that the count reads the whole fix pass, and lists the other open findings the pass takes whatever the answer. Where the route takes no inspection or the key does not read, it says that every fix owes a round.
- The filing step reads the same for a weighing and a settlement, so its `does:` line no longer says "the settlement of round N sent".

**Gaps of the frame, filled, for the proofer of the round to read:**

- Where an open finding stands at a chain's third finding, Owlery's own decision on the chain comes first and no weighing is asked, since that round is settled.
- Where the record already holds the orchestrator's fold for the round, no weighing is owed for it. An earlier build judged that fold with no weighing, and the work item meets the weighing at its next round.
- A fix that is not small by count may still buy no round for its own sake: a round is owed anyway where the open `must` fixes pass the bound alone, or where the route takes no inspection. The orchestrator's definition then judges a `should` by its own size and the two other clauses. Where no other finding is open, a fix the prompt says owes a round is not small.
- `docs/architecture.md` and its Korean edition name the judgments in prose as well as in the table, count them, and give the order of the acts after a round. Those three sentences became untrue and changed too, though `## Rule changes` does not name them. So did the sentence of `docs/forms/the-round-record.md` on what closes a finding.

**For phase 3.** The weighing is asked for every round before the rounds stop that leaves a `should` open, one located in the work item's records alone among them. The prompt tells the orchestrator that the fix pass takes each `fix` finding and claims nothing of its grounds, because the fix pass is not given them yet. The paragraph `## Rule changes` adds to `docs/architecture.md` waits for that phase, since it states what Owlery decides alone.

**What stays as a settlement has it:**

- A daemon that dies between writing the decision and its commit leaves the uncommitted decision and step in the worktree. The weighing does not stand at the head, so it is asked again, and the first decision stays beside the second.
- After a `no` of the convergence judgment, the settlement sends each `should` still open to a follow-up issue, one the weighing had answered `fix` among them.
- A filing step still holds a delegated merge, until phase 4.

**Claims.** `<breaks>` stands for the `--replace` pairs of a call, and `<scratch>` for the builder's scratch directory. The calls ran in a clone of the branch at 67aeead4e, in `apps/desktop`, except the first, which ran at its top. Each `<cases>` is `node scripts/test-in-electron.mjs test/<file>`.

```
agentic red --from f84650619 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/role-bundle-texts.test.ts" apps/desktop/role-bundle
agentic red: red (exit 1 with the paths as f84650619 holds them, exit 0 at HEAD 67aeead4e; 0 of 1 paths did not stand at f84650619, and 0 files of HEAD's were taken out; 6.7s)
agentic mutate src/daemon/chain/should-weighing.ts --tests "<cases: should-weighing.test.ts>" --out <scratch>/m-weigh <breaks>
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (33.6s)
agentic mutate src/daemon/chain/step.ts --tests "<cases: chain.test.ts>" --out <scratch>/m-step <breaks>
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (24.6s)
agentic mutate src/daemon/chain-turn.ts --tests "<cases: chain-turn.test.ts>" --out <scratch>/m-turn <breaks>
red: the cases failed against the mutation (exit 1) (6.1s)
agentic mutate src/daemon/judgment-records.ts --tests "<cases: judgment-records.test.ts>" --out <scratch>/m-rec <breaks>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (13.0s)
agentic mutate role-bundle/agents/orchestrator.md --tests "<cases: role-bundle-texts.test.ts>" --out <scratch>/m-def <breaks>
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (31.1s)
agentic mutate src/daemon/chain/standing.ts --tests "<cases: chain-standing.test.ts>" --out <scratch>/m-stand <breaks>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (425.0s)
agentic mutate src/daemon/small-change.ts --tests "<cases: small-change.test.ts>" --out <scratch>/m-small <breaks>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (33.1s)
agentic mutate src/daemon/daemon-chain-run.ts --tests "<cases: chain-judgments.test.ts>" --out <scratch>/m-seam <breaks>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (834.2s)
```

**Runs at 67aeead4e.** `node apps/desktop/scripts/tests-reading.mjs` names 408 files for the phase's paths, 72 of them of the layer `app`, which this phase did not run. The 114 `logic` files passed. Of the 222 files of `process`, `daemon` and `pty`, 217 passed, 3 were skipped whole, and two failed one case each on a loaded machine. Those two files, run together three times more, passed in the first and the third run and failed three cases in the second:

- `test/daemon-bring-up.test.ts`, the case (A8), ran out its 30 s wait for the second pull request's hold, which issue #1772 describes.
- `test/chain-gate.test.ts`, three cases of a stopped gate, read a process of the command as still running, which issue #1801 describes for a `(bash)` process.

The same two files passed in three runs of three at f84650619, so no run shows either failure without this phase's change. Neither case reaches a round with a finding. The phase's seven changed files of `process` and `daemon` passed once under `OWLERY_TEST_SLOW=1`.
