# Inspection: 1798364833-a-reversal-reads-applied-once-it-is

Each run was made in `apps/desktop` of a clone of the audited commit, or in the clone's top for `agentic red`. The clone's `git status --porcelain` was empty before the first run and after the last. The audit is whole, since HEAD does not descend from the commits the two earlier blocks name.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| A case holds each half of the issue, red against today's code | issue #2048, *Done when*, and `trail/phases/phase-1.md` on S1 and S2 | `agentic red --from 8be89fd8c` with `test/build-stages.test.ts -t became`, over `apps/desktop/src/daemon` and `apps/desktop/src/shared` | holds: red on both halves in one assertion. The base writes `applied` with the head the pass left for the reversal the pass handed back, and that head in place of the commit the pass named for the other |
| The phase's own choice of cases for S2 was seen red | `trail/phases/phase-1.md`, its first `agentic red` | the same with `-t S2` | holds: red, in the same case and assertion |
| The cases on the view, the carry's draft and the settle were seen red | `trail/phases/phase-3.md`, its reds of `view-decisions`, `decision-carry` and `settle` | `agentic red --from cffdd05ab` with the three files and `-t 2048`, over `apps/desktop/src` | holds: red in each file, each on what the case expects |
| The same call of `fix-pass` works again once git takes the refused commit, seen red | `trail/phases/phase-2.md`, its red of `chain-command-reversals` | `agentic red --from a00bec2b6` with `-t again`, over `apps/desktop/src/daemon` and `apps/desktop/src/shared` | holds: red on the record's text |
| round-2#1: the two new cases failed at the round's target | `trail/rounds/round-2.md` finding 1, its `answer:` | `agentic red --from 03398a0cf` with `test/daemon-late-reversals.test.ts -t words`, over `apps/desktop/src` | holds: both red, since the lists name no late reversal |
| round-3#1: the pin of the orchestrator's text | `trail/rounds/round-3.md` finding 1 | `agentic red --from 6c7f0dcfa` with `test/role-bundle-texts.test.ts`, over `apps/desktop/role-bundle` | holds: red on that sentence alone |
| Breaks of `apps/desktop/src/daemon/chain/reversal-answers.ts` | `trail/phases/phase-1.md`, `trail/phases/phase-2.md` and `trail/phases/phase-3.md` | `agentic mutate` with 6 of their breaks and `test/reversal-answers.test.ts` | holds: 6 red of 6. They are the read of the commit, the first pass that asks, the reversal left unsaid, the step beside a returned one, that step taken by the person's reversal, and a carried one at a take-back |
| Breaks of `apps/desktop/src/daemon/cut-commit.ts` | `trail/phases/phase-2.md` | `agentic mutate` with 2 of its breaks and `test/cut-reversals.test.ts` | holds: 2 red of 2 |
| Breaks of `apps/desktop/src/daemon/kept-row-ends.ts` | `trail/phases/phase-3.md` | `agentic mutate` with 2 of its breaks and `test/settle.test.ts` | holds: 2 red of 2 |
| Breaks of `apps/desktop/src/renderer/view/decisions.ts` | `trail/phases/phase-3.md` | `agentic mutate` with 4 of its breaks and `test/view-decisions.test.ts` | holds: 4 red of 4 |
| round-2#1: a break of the comparison, of the refusal and of the key each turns a case red | `trail/rounds/round-2.md` finding 1, its `answer:` | `agentic mutate` of `apps/desktop/src/daemon/late-reversals.ts` with 2 breaks and of `apps/desktop/src/daemon/daemon-carry.ts` with 1, and `test/daemon-late-reversals.test.ts` | holds: 3 red of 3, in the two cases the fix added |
| The daemon tells the recorder of a second pass | `trail/phases/phase-1.md`, its last break of `daemon-chain-run.ts` | the claim's `agentic mutate`, with `test/chain-reversal-answers.test.ts` | holds: red |
| The case of S8 watches the read of a mark's commit, though it passes at the base | `trail/phases/phase-3.md`, its break of `left-steps.ts` | the claim's `agentic mutate`, with `test/watch-marks.test.ts -t S8` | holds: red |
| S12 and H4 on the real path: a session in a pane answers with the block and tells the person | `gaps.md` row 5 | `bash verify.sh` on the evidence kept of the run at `6c7f0dcfa`, and a read of the answer handed in and of the picture of the view | holds: exit 0, each of its reads held. The answer is `returned` with why, the pane tells the person so and names both presses, and the view shows the row and the step. HEAD differs from that commit outside the work item's directory in one sentence of the orchestrator agent, its pin and one sentence of `docs/architecture.md` in both editions |
| The write of every reversal as `applied` at the branch's head is gone, and so are the words that count heavy decisions alone | `frame/design.md` *Removes* | `git grep -nE 'withApplied\(' -- apps/desktop/src`, `git grep -nE "with the branch's head after the pass" -- apps docs`, and `git grep -nE 'your reversal of [^ ]+ heavy' -- . ':!agentory/threads'` | holds: `withApplied` is called in `chain/reversal-answers.ts` alone, each time with the commit the pass named, and the other two print no line. No test pins the old write, and the texts that still speak of a pass taking a reversal in say nothing of what it is written as |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A reversal reads as applied only where the pass that got it says that it carried it out and names what holds it | `apps/desktop/src/daemon/chain/reversal-answers.ts#reversalsAnswered`, `apps/desktop/src/daemon/build-stages.ts#recordFixPass`, `apps/desktop/src/renderer/view/decisions.ts#reversalHead` | holds: `applied` is written from a `reversal:` block alone, with the commit it names, which the branch has to hold. The daemon's chain and a pane's `fix-pass` go through the one recorder |
| Where the pass did not, the decision says so with the pass's reason, and the person can answer | `apps/desktop/src/daemon/decision-record-text.ts#withReturned`, `apps/desktop/src/shared/returned-step.ts`, `apps/desktop/src/daemon/chain/reversal-answers.ts#withPersonsReversal`, `apps/desktop/src/daemon/kept-row-ends.ts#decisionKeeps`, and the committed shots | holds: the row reads "Reversed, and not carried out" with why. "Reverse" says it again, "Mark taken" lets it be, and the settle offers both ends |
| A case holds each of the two, red against today's code | `apps/desktop/test/build-stages.test.ts:556` | holds: the first row of *Claims re-run* |
| The comment of 2026-12-26: a merge given to Owlery waits while a reversal stands that no pass has answered | `apps/desktop/src/daemon/chain/says.ts#recordHoldOf` and `apps/desktop/src/daemon/pull-request-watch.ts#unreadBeforeMerge` at the base | holds: it merged in #2171, and the diff changes neither. A returned reversal holds the merge by its step |

## Notes

No note.

```aicd
target: 2b4d0ba327467fc543d3608fcac585da36fc7482 against d588a30e96a7c38ffdf4c9cc92c73a087b4248b4
confirms: round-1#2
Verdict: withheld reason: (1) round-1#1 does not hold: `apps/desktop/test/reversal-merge.test.ts:65` reads the inspection right after `ready`, before the daemon has read the branch, so the case of S14 passes only where the daemon is ahead of it, failed 6 runs of 6 beside other runs, and failed in the gate's first run at the audited commit, outside the files `trail/gate.md` names; the line has to wait until the inspection reads `cleared`. (2) `changelog.md:12` says that a person who reverses an earlier decision while the first reversal stands is told again, and `apps/desktop/src/shared/merge-left.ts#mergeLeftNotifications` tells them nothing where the hold stands at that press.
```

```aicd
target: 3097775500f86b3dd9e414b31447395e5e477dc8 against d588a30e96a7c38ffdf4c9cc92c73a087b4248b4
confirms: round-1#1
confirms: round-1#2
Verdict: cleared
```

```aicd
target: 35f733c3a42b0c100d359ec5338526e69cd76955 against 8be89fd8c287aefb8f401a0b532d6e64f336c402
Verdict: cleared
```
