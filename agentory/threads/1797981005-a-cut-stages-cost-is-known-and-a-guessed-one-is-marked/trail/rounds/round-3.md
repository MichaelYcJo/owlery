# Review round 3: 1797981005-a-cut-stages-cost-is-known-and-a-guessed-one-is-marked

```aicd
target: 086db3048, fixes 320b4d440..086db3048
```

`<runner>` below is `env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs`, run in `apps/desktop` of the round's own clone.

## Findings

None.

## Confirmations

```aicd
confirms: round-2#1
```

What holds: `apps/desktop/src/daemon/daemon-gate.ts` enters a check's run in one function, `enter`, which reads the ledger again before the append where the daemon has closed. Round 2's probe, with a real next daemon, gives one entry in 2 of 2 runs, where it gave two before. The new `apps/desktop/test/chain-gate-closed.test.ts` holds one case for each wait a close can fall into, line 468's among them, which round 2 found unheld. The other appends under `apps/desktop/src` read the ledger again or have no wait before them, as the corrected row of *Judgments of the run* says.

What matched: the docstring of `backParts` in `apps/desktop/src/renderer/sheet.ts` against the function. It names the foot's parts in the order the function draws them: the sums, the sessions outside the chain, a converted cost, a guess, a stopped stage's cost, the limit used, the refused calls and the lines not read.

What matched: the docstring of `backSection` in `apps/desktop/src/daemon/github.ts` against `backBlocks`. The sums come with the sentences on a converted cost, a guess, a stopped stage's cost and the limit used, in that order, and then the sessions outside the chain, the refused calls and the lines not read.

What matched: whether another text lists these sentences and leaves out the one on a stopped stage's cost. None does. The round searched the comments, the type descriptions and the documents of `apps`, `scripts` and `docs` for a passage that names two or more of a converted cost, a guess and the limit used, and read the candidates that name no stopped stage. The search goes by words, so it is a sample. The row *The inspection sheet* of `docs/design.md` and its Korean edition name all four sentences in order. The fields of `Back` in `apps/desktop/src/shared/inspection-sheet.ts` describe each one. The head comments of that file and of `apps/desktop/src/daemon/ledger-export.ts` list none.

The passage nearest to such a list is `docs/architecture.md:331`, on the ledger's export. It says that a converted cost and a guess each carry their word "with the sentence" that explains it. It ties each word to its sentence and does not list the sheet's sentences: the one on the limit used is not there either. It is true as it stands, so it is no finding.

What matched: the merge of the base. Its resolution changed nothing. What it brought in adds no append to the ledger and changes no text that this work item's diff or records contradict.

One subject: `apps/desktop/src/daemon/github.ts` holds the pull request's reach to GitHub and the body it sends, and this change adds two sentences to that body and one line to a comment.

One subject: `apps/desktop/test/chain-gate.test.ts` holds the runs of a chain's checks, and the case of a closed daemon now stands in a file of its own.

One subject: `apps/desktop/src/daemon/adapters/claude.ts`, `apps/desktop/src/daemon/daemon-chain-run.ts` and `apps/desktop/src/daemon/daemon-role-sessions.ts` stand as round 1 judged them, since nothing after round 2's target touched them.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` are those round 2 judged, and none is new.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the typecheck and the suite pass at the target. The newest gate run is at 2384d7ea4, and `086db3048` changes comments in two source files after it, so `chain_check.py` reads that run as behind HEAD | `trail/gate.md` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `<runner> test/chain-gate.test.ts -t PROBE`: the commit of a passed run's record is held, the daemon closes, the next one starts 1 s later, and the commit goes on | one entry in 2 of 2 runs |
