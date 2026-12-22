# Review round 1: 1797893288-the-chains-withholds-stand-on-how-a-row-is-written

```aicd
target: c3e7a2507 against origin/release/next
```

## Findings

### 1. In the daemon's chain, a row a refused stage closed in free text and committed is recorded by the next stage, and nothing names it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/build-stages.ts:284`, `apps/desktop/src/daemon/build-stages.ts:352`, `apps/desktop/src/daemon/build-stages.ts:508`, `apps/desktop/src/daemon/build-stages.ts:576`, `apps/desktop/src/daemon/comment-stages.ts:99`, `apps/desktop/src/daemon/comment-stages.ts:148`, `apps/desktop/src/daemon/gate-failure-stages.ts:203`, `apps/desktop/src/daemon/gate-failure-stages.ts:264`, `apps/desktop/src/daemon/daemon-chain-run.ts:609`, `docs/architecture.md:422`, `docs/architecture.ko.md:422`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_slip.test.ts -t PROBE`, read `apps/desktop/src/daemon/chain-command-stages.ts:199`, `apps/desktop/src/daemon/stage-commit.ts:166`
```

Why it matters: the daemon takes `standing.head`, the head before this session, as the commit the stage started from. A crafter's session closes a row with `closure: seen on screen` and commits `gaps.md` itself. Owlery refuses the record and stops. The next session of the same phase or pass starts from that very commit, so `closedRowsHeld` reads the row as closed before the stage. The probe ran both a build and a fix pass that way. Each was refused once. Then the next prompt held no line on the row, and the next record commit landed with the free-text close in it. No later step reads a closed row, so the inspector is the first to meet it, which is the withheld inspection the issue is about. The issue's second *Done when* item asks that each closed row a role writes names its run or record.

How far it reaches: the build's prompt tells the crafter to commit no file of the work item's directory, so the slip needs a session that departs from its prompt. No code refuses that commit. After a refused fix pass, the prompt still quotes the last stop. After a refused build it holds nothing of it.

Two things in the tree already answer the same situation the other way. The chain command takes the newest commit that wrote the round's or the batch's record, so in a pane the row is still held at the next `owed` (`apps/desktop/test/chain-command-memo.test.ts`, its first case). And `memoStops` reads a removed memo back to the phase's fork or the round's target, so that a removal an earlier stage committed is still seen. The two launches therefore give two results for one branch.

`frame/design.md` S5 has the build do this, and `trail/phases/phase-2.md` names it as a gap and keeps S5 as written. The fix narrows S5: "before the stage" becomes "before the phase or the pass's record". What the replaced lines handle is a row closed before the work the stage answers, which the fix keeps. It gives up a row that somebody closes in free text between that record and the pass, which is then held as it already is in a pane, and a crafter can mend it with `recorded in`.

The statements of the fact, by `git grep -n -F -e 'when the stage started' -e 'the commit the stage started from' -e 'before the pass started' -- docs apps/desktop agentory/threads/1797893288-the-chains-withholds-stand-on-how-a-row-is-written`, which is a sample: `docs/architecture.md:422` with its Korean edition, S4 and S5 and the operations of `## Rule changes` in `frame/design.md`, the comments of `memo-hold.ts` and `stage-commit.ts#Place.started`, and the case of `build-stages.test.ts:592`. That case and the one of `gate-failure-stages.test.ts` that opens "commits nothing of the pass where the closing memo holds a row the pass closed" expect a row closed between the record and the pass to pass, so both change with the fix.

```ts
// stage-commit.ts: the read of chain-command-stages.ts#passPlaceOf, moved here so both launches share it.
// NAME NOT IN TREE: passStarted. `record` is the round's, the batch's or the failure's record, by its whole path.
export const passStarted = (worktree: string, record: string): Promise<string | null> =>
  newestCommitOf(worktree, relative(worktree, record).split("\\").join("/"));

// Each pass's prompt and record commit (fix pass, comments, failure), in place of `place.started ?? standing.head`:
started: (await passStarted(worktree, file)) ?? standing.head

// buildStage and recordBuild: the phase's start, which phaseCommits already gives as `start`, in place of `standing.head`:
memo: { held: [standing.head, fork], started: start }
```

`Place.started` and `passPlaceOf` then have no reader and go. A new case for each of a build and a pass closes a row in free text in a commit of a refused stage, and expects the next prompt to name the row and the next record commit to refuse it.

```aicd
verdict: deferred #1802
answer: The finding holds. Its fix touches the start of each stage in four modules, a rule of the policy document in both editions and two standing cases, so it is not small, and the issue is met without it: the row slips only where a session commits a file its prompt tells it not to, at the cost of one inspection. The issue carries the record's fix and its places.
```

## Confirmations

What matched: the change does what the issue asks but for finding 1. The search for `correction row` over `apps/desktop/role-bundle` prints no line. The form, the template and each text that has a role write a row give the openings (`apps/desktop/role-bundle/skills/implement/SKILL.md` *4. The closing memo — only what the diff cannot show*). An open row with no opening is named before the gate and the inspection, in the daemon (`apps/desktop/src/daemon/daemon-gate.ts:298`, `apps/desktop/src/daemon/daemon-chain-run.ts:929`) and in a pane (`apps/desktop/src/daemon/chain-command-stages.ts:323` and `:561`).

What matched: what worked before still works. The block grammar, `closing-memo.ts` and the settle are not in the diff, the stop before the gate and the inspection reads no closed row and passes a memo of the earlier form, and `memoStops` keeps its earlier stops with their sentences. Read at `apps/desktop/src/daemon/memo-hold.ts:218` and `apps/desktop/src/daemon/stage-commit.ts:158`.

What matched: the tests protect the change. Each seam the diff touches has a break that a phase record claims and that names a test command reaching both sides, read against the cases, so the round ran no break of its own. The one behaviour no case holds as it should be is finding 1's.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` still holds the run of a work item's chain, stage by stage; the change adds one call and its comment, and the judgment stands in `memo-hold.ts`.

One subject: `apps/desktop/test/role-bundle-texts.test.ts` still holds what the role bundle's texts say to a role; the change adds one case on the step `memo` of the inspection skill's table.

The case `case-candidates.mjs` prints as `paired`, `apps/desktop/test/role-bundle-frame.test.ts:181` with `apps/desktop/test/role-bundle-review.test.ts:107`, stands: the first pins what the framing method says of a run only the person can take, the second how the proofer and the inspector read the issue's record, and the two share the shape of a loop over sentences and no fact.

On the other two places the prompt named. In a pane, the newest commit that wrote the round's or the batch's record is a sound start: the pass writes no line of that record, and a row it holds wrongly can be mended in the same call. What the settler writes into a memo of the earlier form is held by no code, since the settle reads `state:` alone, so an open row it spells in any way stops nothing.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the target, which holds a merge of the base made after the phases' runs, and the two cases that failed once under load in phase 3 | `gaps.md` *Not verified* | the orchestrator, by the broad run |
| Whether an inspector of the daemon's chain withholds less often on a memo's row, since no record of this repository shows that chain | `frame/design.md` *The reading that shows the change acted* | the orchestrator, by that reading once the work has shipped |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_slip.test.ts -t PROBE`, in a clone at the target; the file is `test/build-stages.test.ts` with two cases added. Each case has a stage close row 1 with `closure: seen on screen`, commits `gaps.md`, calls the stage's recorder (`recordBuild`, `recordFixPass`), reads the standing again at the new head, builds the next prompt and calls the recorder once more | Build and fix pass alike: the first call was refused with "row 1 at line 5 was closed since the stage started"; the next prompt did not hold "Owlery would not commit this stage's record"; the next call recorded the stage, with the memo still reading `closure: seen on screen` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | Two files: `daemon-chain-run.ts`, 945 lines from 940, and `role-bundle-texts.test.ts`, 871 from 858 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | One line, the `paired` one above |
| A script that reads each operation of `## Rule changes` against the documents | Each `to` stands in its document at the target, and each `from` stood in it at the base |
| `node scripts/agenticseal-changes.mjs --repo <a clone of AgenticSeal> --to 0.67.0` | Nothing left to weigh for `templates/records/sdd-gaps.md` |
