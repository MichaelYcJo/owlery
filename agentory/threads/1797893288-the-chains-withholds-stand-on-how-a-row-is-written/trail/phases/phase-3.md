# Phase 3: 1797893288-the-chains-withholds-stand-on-how-a-row-is-written

## What this phase found

**What issue #1793 reads of this phase:** `apps/desktop/src/daemon/memo-hold.ts#inspectionRowsStop` gives the sentence that stops a check of the inspector module and the inspection over the memo the head holds, or null. An inspector that Owlery starts so meets no open row of H1 (e) and none out of form. A memo that does not read still reaches it, since S8 lets one pass this step.

**Choices taken from a `left to the build` row of `frame/plan.md` *Alternatives considered*:**

- Whether the memo is read once for the two steps: it is read at each. The daemon reads it in `daemon-gate.ts#GateSubject.runGate` and `daemon-chain-run.ts#ChainRunSubject.runInspection`. The chain command's `owed` reads it in one place for both steps, and `gate` reads it again.
- Each further place outside the policy root that states when a row stops a stage, by `git grep -n -i -e 'memo-hold' -e 'closing memo' -e 'before the inspection'` over `apps/desktop/src` and `apps/desktop/role-bundle`, which is a sample: the comments of `memo-hold.ts`, `daemon-gate.ts`, `daemon-chain-run.ts` and `chain-command-stages.ts` were changed. `stage-commit.ts#memoStops` stays, since it speaks of a stage's record alone, and so does `skills/implement/SKILL.md` *4. The closing memo — only what the diff cannot show*, whose sentence that a row of the fifth kind does not stand open at the inspection still holds. In `docs/architecture.md` the paragraphs on the gate and on a pane were changed beside the new rule, with their Korean twins.

**Gaps of the frame, filled. The proofer of the round reads each:**

- S6 has the gate's step stop, and the gate's step can owe a crafter's pass on an open failure record in place of a run (`chain/failed-gate.ts#gateAt`). The build runs that pass first and reads the memo only before a run. S2 promises that the next crafter's stage is told of the row, and a stop there would have a person mend what the pass mends. Where the crafter's refused stage also committed a fix, the record no longer holds at the head, a round and then a run are owed, and the stop before that run stands.
- The gate's step runs each check the inspector module names, and the frame names the broad gate alone. The stop stands before each of them, since `Step` gives them one step.
- Where the newest verdict is `undecided` and owes its ruling, the step owed is the inspection, so the stop stands before the ruling too.
- The frame does not give the form in which `owed` prints the sentence. It prints the step `memo`, with `before` (`gate` or `inspection`), `round` and `says`, and exits 0, as the steps a pane is handed no stage for do. `gate` exits 1 with the sentence. `inspect` does not read the memo: `owed` handed its prompt over a memo that passed, and refusing the answer would spend the inspector's run.

**S8's list and this step:** a memo that is a link at the head, or no file there, is read as no memo here, and `stage-commit.ts#memoStops` still refuses it at a stage's record.

**The run on the real path**, at 2888e5cea with the command `pnpm --filter @owlery/desktop run build` made, in a repository made for the run and removed after it, on the route that takes the inspection and no review round. `<chain>` stands for the built `apps/desktop/dist/chain.js` under the installed Electron's Node, as a pane's launcher starts it, and `<item>` for the work item's directory. No agent ran and no daemon listened. The memo's one row read `answerer: the orchestrator, on the owner's word` first, and then `answerer: the person: on the other platform`.

```
<chain> owed
{"step":"memo","before":"gate","round":0,"says":"The chain stopped: the closing memo <item>/gaps.md at the head 1fd5037 holds an open row the inspection cannot clear: row 1 at line 5 is open, and its `answerer:` line opens with no kind of open row. A row that stands open at the inspection opens its `answerer:` line with one of \"the broad gate\", \"a later act, phase <N>\", \"the pull request checks, `<path>`\", \"the person\", with a coordinate that resolves, and any other row is closed by `state: closed` and a `closure:` line that opens with one of \"ran `<command>` at `<commit>`\", \"recorded in `<path>`\". Commit the mended memo before the chain is started again, because this step reads the memo the head holds."}
exit 0
<chain> gate
the same sentence, exit 1
<chain> owed, with the row spelt in the worktree and not committed
the same object, exit 0
<chain> owed, after a commit of <item>/gaps.md alone
{"step":"gate","round":0,"head":"77272dee2e510189b5f5b38f2e0ec5833b41652d","check":"broad gate"}
exit 0
<chain> gate
{"recorded":"gate","round":0,"check":"broad gate","commit":"77272dee2e510189b5f5b38f2e0ec5833b41652d"}
exit 0
<chain> owed, after a commit of the memo with the row spelt `before the inspection: the build`
the step `memo` with "before":"inspection", exit 0
<chain> owed, after a commit of the memo with the row spelt `the person`
{"step":"inspection","round":0,"run":1, ...}, exit 0, with no second gate owed
```

**Claims.** The case of the step `memo` in `role-bundle-texts.test.ts`, the pane's case in `chain-command-memo.test.ts` and the first two cases of `chain-memo.test.ts` were seen red against the seams and the bundle as they stood before the phase:

```
agentic red --from 7b2f51c66 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/chain-memo.test.ts test/chain-command-memo.test.ts test/role-bundle-texts.test.ts" apps/desktop/src/daemon/daemon-gate.ts apps/desktop/src/daemon/daemon-chain-run.ts apps/desktop/src/daemon/chain-command-stages.ts apps/desktop/role-bundle
agentic red: red (exit 1 with the paths as 7b2f51c66 holds them, exit 0 at HEAD 2888e5cea; 0 of 4 paths did not stand at 7b2f51c66, and 0 files of HEAD's were taken out; 82.2s)
```

The third case of `chain-memo.test.ts` passes against that code, which stopped nowhere. It was seen red under the second break of `daemon-gate.ts` below, which reads the memo before the crafter's pass. The two new cases of `memo-hold.test.ts` were seen red under breaks of `inspectionRowsStop`: each of the two reads of a row, the order, the state, the head, a memo that is no file, one that does not read, and the null of a memo with no such row. The seams were broken in the same way: the stop of `runGate` and of `runInspection`, each step of `owed`, and the refusal of `gate`. `<breaks>` stands for the `--replace` pairs:

```
agentic mutate apps/desktop/src/daemon/memo-hold.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/memo-hold.test.ts" <breaks>
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (20.9s)
agentic mutate apps/desktop/src/daemon/daemon-gate.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/chain-memo.test.ts" <breaks>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (55.5s)
agentic mutate apps/desktop/src/daemon/daemon-chain-run.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/chain-memo.test.ts" <break>
red: the cases failed against the mutation (exit 1) (48.4s)
agentic mutate apps/desktop/src/daemon/chain-command-stages.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/chain-command-memo.test.ts" <breaks>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (19.5s)
```

**The runs of the plan's *Verified by* cell**, each over the test files `node apps/desktop/scripts/tests-reading.mjs` prints for the paths changed since 7b2f51c66, where `<files>` stands for those of the layers named:

```
node scripts/test-in-electron.mjs <files of logic, process, daemon and pty>
Tests  2 failed | 2622 passed (2624), exit 1
node scripts/test-in-electron.mjs test/chain-gate.test.ts test/daemon-bring-up.test.ts
Tests  45 passed (45), exit 0, twice
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files of app>
Tests  441 passed | 18 skipped (459), exit 0
node_modules/.bin/tsc --noEmit
exit 0
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

**The two cases that failed in the first run**, at the code this phase leaves. Neither file ran at the commit before the phase, so whether each fails there too under load is not shown:

- `test/daemon-bring-up.test.ts`, the case that opens "stops the chain where the broad gate fails at the merged head", ran out its wait of 30 s for the second pull request's hold. Issue #1772 holds a case of that file with that wait, which fails under load and passes alone.
- `test/chain-gate.test.ts`, the case that opens "ends the command at a client's stopGate", read a sentence with one clause more: "and once its command had ended it left 1 process running: `(bash)`". The case expects none, and the clause comes from the reading of the machine's processes at the stopped run's end, which this phase does not change.

The skipped cases of the layer `app` are among them the files that start a paid session, that type by hand and that take the screenshots. This phase changes no path of the `screenshots` entry of `Check inputs`, so it owes no screenshot run.
