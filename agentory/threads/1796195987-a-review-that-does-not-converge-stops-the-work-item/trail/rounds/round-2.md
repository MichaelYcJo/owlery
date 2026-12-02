# Review round 2: 1796195987-a-review-that-does-not-converge-stops-the-work-item

```iadd
target: 1c674986 against origin/release/v0.3.3
```

This is a verifying round. Its target is the range `80b6c7e9..1c674986`, which holds the framer's fold `6f6876a5`, the fix pass `45737a46`, `db55cdfd` and `309aca67`, and the closes `1c674986`. The round carries from round 1 the coordinates of the three findings and the probe's account of what the hook-refused commit left, and it reaches its own verdict on the code as it stands. The base stands at `5f460565`. The wording of records is not reviewed.

## Findings

### 1. The closes of round 1's findings 1 and 2 name a commit that changed none of the paths their findings locate

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796195987-a-review-that-does-not-converge-stops-the-work-item/trail/rounds/round-1.md:57`, `agentory/threads/1796195987-a-review-that-does-not-converge-stops-the-work-item/trail/rounds/round-1.md:94`
evidence: executed `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.3 --root . --worktree` from the branch worktree's top; executed `git show --stat --format=%h 45737a46` and `git show --stat --format=%h db55cdfd`
```

Why it matters: both closes read `verdict: fixed db55cdfd`, which the fix pass's own account describes as the commit of the daemon cases. `db55cdfd` changed `apps/desktop/test/chain-judgments.test.ts` alone. The code of the fix, `daemon-chain-run.ts`, `daemon-record.ts`, `chain/settlement.ts` and `decision-record-text.ts`, stands in `45737a46`. The check refuses both lines at the ready pull request, quoted: "reads `verdict: fixed db55cdfd`, and `db55cdfd` touches no path its `location:` names ... it changed `apps/desktop/test/chain-judgments.test.ts`". The `fixed` commit must touch a path the finding's `location:` names, so a pull request opened on this record fails its seal check.

```text
In round-1.md, change both closes of findings 1 and 2 to `verdict: fixed 45737a46`,
which changed `daemon-chain-run.ts`, `daemon-record.ts` and `chain/settlement.ts`,
or add to each close block a `location:` line naming the test file `db55cdfd` changed.
```

```iadd
verdict: fixed 8bf8204d
answer: Both closes now name `45737a46`, the commit that changed the paths the findings locate (`daemon-chain-run.ts`, `daemon-record.ts`, `chain/settlement.ts`, `decision-record-text.ts`); the commit touched `round-1.md` alone.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `daemon-chain-run.ts:608-613` takes the settlement's decision out through `RecordSubject#withdrawn` where `chainCommit` throws, and `:696-702` does the same for a ruling only where `asked` is `"inspection"`. Read in `stage-commit.ts#commitRecords` that a commit which fails throws a `ChainStop` with the files written, and in `worktree-stands.ts#commitPaths` that a commit which landed returns, also where the commit's timeout fired after it landed (`carried()`), so the arm never takes out a decision a commit holds. Executed: the three daemon cases of `describe("a decision whose commit failed")` in `apps/desktop/test/chain-judgments.test.ts` pass. The first holds one decision, `reject` with no heavy line, at the head after a `commit-msg` hook refused the settlement once, which is the end of probe case A. The third holds one carried question after a refused ruling, which is the end of probe case B. The second holds that a proofer's ruling, which the order does not ask again (`daemon-chain-run.ts:342`, `:359`), keeps its decision. The class named in round 1, every decision the chain run writes before a commit, is the settlement and the inspector's ruling; the build's, the round's and the fix pass's rulings are asked no more once their stage's record is committed, so leaving their decision for the next commit is right.

One check of the fix pass's own unit: `withoutBlock` (`decision-record-text.ts:443-447`) removes by the block's kind and id and takes out nothing else. A person's decision or answer, another stage's block and a later id all stand. The case in `decision-record-text.test.ts` holds the text equal to the one before the append, for a decision and for a step, and holds that a later block stands where an earlier one is taken out. A decision a person answers inside the commit's window is taken out with the stage's id, a window the length of one commit and a hook, which this round weighs as no defect since a person's answer to a decision the stage has not yet committed is none the frame offers.

```iadd
confirms: round-1#2
```
What holds: `chain/settlement.ts#settlementGrounds` (`:157-162`) cuts each finding's grounds to an even share of `STATE_TEXT_CHARS` after the names and the separators, so `Daemon#decided`'s cut at `daemon-record.ts:84` takes no finding's name off the line. Executed: the case "keeps each finding's name and a share of its grounds ..." of `chain-settlement.test.ts` passes: six findings of about 400 characters give a line within the limit, and each reads back through `settlementsOf` with its grounds. A line that fits is kept whole. What the pass leaves, a grounds text that holds `; round-<N>#<k>: ` of its own, is named in its close and in `gaps.md` *Not done*, and it was a limit round 1 itself named. A single surrogate half at a cut's end can stand before the ellipsis; it reads as one odd character in a text a person reads and breaks no reader.

```iadd
confirms: round-1#3
```
What holds: the framer's fold `6f6876a5` leaves what follows the ceiling of rulings in the `add` of `docs/architecture.md` alone, and the English and Korean rows of `docs/iadd.md` and `docs/iadd.ko.md` link that section. Executed: `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.3 --root . --worktree` prints no notice at the lines of `## Rule changes` for a repeated passage.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` runs the stages of one work item's chain in order and commits each one's record, and the fix pass adds to it only the two failure arms of those stages.

## Not judged

| What | Location | Who answers |
|---|---|---|
| A daemon that ends between a stage's write and its commit still leaves the decision in the worktree, since nothing removes it at the next start; the close and `gaps.md` name it and file it as #660 | `apps/desktop/src/daemon/daemon-chain-run.ts:605-613` | The owner of #660 |
| The desktop suite as a whole at `1c674986`, `unverified`. This round ran the three files named under Probes | the work item's diff | The orchestrator's broad gate |
| The runs on the real path of each phase, and the screenshot run, which `gaps.md` *Not verified* names | `gaps.md` *Not verified* | The orchestrator, after the last round |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-settlement.test.ts test/decision-record-text.test.ts test/chain-judgments.test.ts` in `apps/desktop` at `1c674986` | 3 files and 109 cases passed, among them the four cases the fix pass added |
