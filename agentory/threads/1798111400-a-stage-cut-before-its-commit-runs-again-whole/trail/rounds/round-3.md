# Review round 3: 1798111400-a-stage-cut-before-its-commit-runs-again-whole

```aicd
target: d8d53d32bb13703030e163a64ad7e0e8f07229fe, fixes 1f4355150..d8d53d32b
```

A verifying round by the proofer of rounds 1 and 2. It read round 2's closes, the issue, the branch's own commits of the range with the code they call, the two merges' resolutions, and the records the range changed. What earlier reading carried is coordinates alone. The probes R1 to R3 are cases of one file in the round's clone, `apps/desktop/test/test_tmp_r3.test.ts`, on the `cut()` of `apps/desktop/test/cut-commit.test.ts`.

## Findings

### 1. The step a fix pass left is removed for good where the person's commit holds some of the pass's closes and not all

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/cut-commit.ts:452`, `apps/desktop/src/daemon/cut-commit.ts:520`, `agentory/threads/1798111400-a-stage-cut-before-its-commit-runs-again-whole/changelog.md:9`, `docs/architecture.md:487`, `docs/architecture.ko.md:487`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r3.test.ts` in `apps/desktop`, its case R1; read `apps/desktop/src/daemon/cut-commit.ts:452`, `apps/desktop/src/daemon/cut-commit.ts:520`
reopens: round-2#1
recurs: round-2#1
```

The two findings share `withoutKept` and `landed`. In R1 a pass closed findings 1 and 2 and left the step "Publish the page.". Its commit was refused, and the person committed by hand the round's record with the close of finding 1 alone, and `decisions.md` with the step. At the next start `landed` gives null, since finding 2 is open. The step leaves the head and the worktree, and the decision says that the fix pass runs again whole.

It does not run again whole. The next pass is owed finding 2 only, and a step that belonged to the fix of finding 1 is left by nobody. The changelog says of just this act: "The step left for you stays." A person reaches it by taking out a close they do not agree with before they commit, which is rare. The loss is silent, and it is an act that only the person can do. No case holds a text with some of the closes: with `answered.some` made `answered.every`, all 39 cases of `cut-commit.test.ts` pass.

This is the third finding in which a take-back loses the person's step: round 1's on a merge, round 2's on a record in another text, and this one. Each fix taught the code one more case in which the stage does not run again, or not in full. So the mechanism should stop deciding whether a step on the head may go. A take-back should remove only what no commit holds. What a commit of the branch holds is the branch's, a step like a question and a decision, which already stay.

The doubled step of round 1's finding 2 is then met where the second step is written: a stage does not leave a step that already stands `left` in the same words. Where an agent words it differently, two steps stand, which the person sees and ends with one mark. A lost step nobody sees. With this rule no answer of `landed` can lose a step the head holds.

```ts
// cut-commit.ts, withoutKept: a block the head holds stays, but for the block of a batch that held no question, which has no id
const stays = (block: AddedBlock): boolean => always(block) || addedBlockIn(text, block) === "worded" || (block.id !== null && addedBlockIn(committed, block) !== null);
// stage-outcome.ts, stageChange: a step that stands `left` in the same words is not left twice
const stepped = steps.reduce((written, step) => (readDecisionRecord(written).steps.some(({ does, state }) => state === "left" && does === oneLine(step.does)) ? written : withStep(written, { ...step, by: role })), text);
```

With these lines R1 keeps the step once. Over the case files of the cut stages (`cut-commit`, `chain-stage-recorded`, `chain-stage-cut`, `chain-stage-cut-worktree`, `chain-stage-refused`, `chain-build-cut`, `chain-merge-cut`, `chain-frame-cut`), two cases go red, and both hold the rule that is replaced. The S7 case of `cut-commit.test.ts` expects the head's step to go. The S9 case of `chain-stage-cut-worktree.test.ts`, round 1's doubled step, still holds each step once and only in another order. The lines need `oneLine` and `readDecisionRecord` imported in `stage-outcome.ts`.

The fix also owes a case with some of the closes, and the sentence that a step the head holds goes, in both editions of the document and in `frame/design.md` H4 and `## Rule changes`.

```aicd
verdict: fixed b289941ca
answer: The rule is the round's: a take-back removes only what no commit of the branch holds, so a step the head holds stays, as a question and a decision do. `withoutKept` asks no longer whether a step on the head may go; that condition, its comment and the expectation of the S7 case went with it, and nothing else in `cut-commit.ts` served it: `landed` still decides whether the stage is recorded, and the clause for a pass whose merge stands still writes a block the cut left unwritten, which no commit holds. The one exception, the block of a batch that held no question, stands from before and is named in H4 and in both editions of the document (`72b639f8f`). One change to the round's lines: `stageChange` compares what a step does and how, not what it does alone, since the same act by another command is another act, and a step dropped for it would be a loss nobody sees. The grounds are not compared, so the first step's stand. The rule holds for every stage that writes a step through `stageChange`, which is every session the daemon's chain runs, by `daemon-chain-stage.ts#runStage`: the frame and the reframe, a build's phase, a round, each fix pass, the pass on a merge, the inspection, and the orchestrator's route, judgments and rulings. There a step in the words of one that stands `left`, whoever left it, is not left again, so two phases that ask for one act by one command leave one step; where no commit of a refused stage was kept, the pass that runs again leaves its step no second time either. It changes nothing in a pane: the chain command reads no `leaves:` block and calls no `stageChange`. Nor does it change a step the orchestrator's ruling, a settlement or a weighing leaves as a `step`, which `daemon-record.ts#leftStep` writes, or the one a judgment of direct leaves, which `stages-before-build.ts` writes. The paths into and out of `withoutKept`, `takesBack` and `landed` are the list in round 2's close of finding 1, with these cases changed or added in `apps/desktop/test/cut-commit.test.ts`: some of a pass's closes committed by the person, refused before or cut, "is owed still where the person committed some of the pass's closes and not all", red with `answered.some` made `answered.every` and with the old condition put back; and a step, a question and a decision the head holds, "leaves each block that carries the person's word". `apps/desktop/test/stage-outcome.test.ts` holds the same words `left`, the same words `taken`, other words and another way to take it. The S9 case of `apps/desktop/test/chain-stage-cut-worktree.test.ts` holds each step once over the chain, in the order the new rule gives. S16, *Scope* item 4, H4 and `## Rule changes` of `frame/design.md`, and the changelog, follow.
```

### 2. The stop over a record that does not read at the branch's head tells the person to mend it, and mending the file does not end the stop

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/cut-commit.ts:497`, `apps/desktop/src/daemon/cut-commit.ts:526`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r3.test.ts` in `apps/desktop`, its case R2; read `apps/desktop/src/daemon/cut-commit.ts:497`, `apps/desktop/src/daemon/cut-commit.ts:526`
regression: round-2#1
recurs: round-2#1
```

Unit: `landed`. The frame's H4 has the chain stop with the reader's words where the text at the head does not read; the fix reads the head for it and the worktree for a refused commit, and says the same sentence for both; the defect comes from the fix, which wrote that sentence.

In R2 the person's own commit held a record that does not read. The chain stopped with "Mend that record, and start the chain again". The person mended the file, and the next start gave the same sentence, word for word, of a file that now reads. Only a commit ends it, and nothing says so. For a refused commit's text in the worktree the sentence is right, since Owlery then commits the mended text itself.

```ts
const mends = head === null ? "Mend that record, and start the chain again" : "The branch's last commit holds it so: mend that record, commit it, and start the chain again";
// and `${refused}. ${mends}`, and the same in the catch of `PhasesUnread`
```

It owes the case "stops the chain with the reader's words, and takes nothing back, where the branch's text of the record does not read" that sentence.

```aicd
verdict: deferred #1982
answer: The stop of the chain at its third finding puts off each `should`. The sentence is wrong for the text the branch holds, and #1982 gives it with a case in release 0.19.7.
```

## Confirmations

```aicd
confirms: round-2#2
```

What holds: a refused commit takes the record as the hook or the person left it, for a round and for a build over the daemon, and the next stage reads that text at the head as it reads any record. A text that dropped what the stage recorded is taken back, with its copy. A second refusal is still the last.

```aicd
confirms: round-2#3
```

What holds: the `.env` decision stands once however often the take-back's commit is refused.

```aicd
confirms: round-2#4
```

What holds: the stage's failure names the copy by its whole path, no agent is handed that path, and `decisions.md` holds none of the machine.

What matched: round 2's Q2, Q3 and Q6, which finding 1 there named, no longer lose the step. Finding 1 above is what its class still holds.

What matched: the question `landed` asks, for each kind of stage, against `apps/desktop/src/daemon/chain/standing.ts#standingOf`. A round is read by its own number, so an earlier round's record is no answer. A record a person began counts only where it reads whole, target line and all, and the order then takes it as the round too. An inspection needs a verdict more than the kept head held. A reframe needs the line of its own round, so an earlier frame does not answer for it. A phase whose record alone stands is still owed. A phase whose cell alone is closed is recorded, as the order has it, and its record is committed from the worktree, where `git commit -a` leaves it. It is missing only where the person closed the cell in a commit and then removed the file.

What matched: the other stops. The one over a build's plan names two acts, and each ends it: a committed plan is finished with, and a plan put back is known again. Where git refuses what is left of a recorded stage, git's words name the cause, and the person can commit the rest by hand.

What matched: a build whose cell a person's commit closed. In R3 the person committed all of it by hand, with Owlery's own text of the plan. Owlery then committed the plan alone, its cell naming the person's commit, and the step stood once. The order needs that commit, since `build-stages.ts#phaseCommits` starts the next phase after it.

What matched: the three departures the closes name. A changed text is no sign that a record answers the order, so the paste's flag was rightly not taken. A pass on a merge with no record is owed to nobody while its merge stands. The plan's second commit is the line above.

What matched: S17. The kept commit is finished first and the name's commit follows at the same turn's top, whichever of the two git refuses, as `apps/desktop/src/daemon/daemon-chain-run.ts:391` and `:396` stand and its two cases show.

What matched: the merges' seams. `isRecordSubject` holds both sides' subjects, and `stage-records.ts` both sides' imports. The frame's sentences on what follows the finishing hold on the merged tree.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` (986 lines) holds the loop over the steps a chain owes. This range grew it by the merges alone.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` (830 lines) holds the start of a chain, and the work changes comments there alone.

One subject: `apps/desktop/test/chain-judgments.test.ts` (854 lines) holds the chain's judged rounds and passes, and the work alters one case's setting.

One subject: `apps/desktop/test/chain-prompts.test.ts` (856 lines) holds the texts and subjects of the chain, and the work adds one subject.

The lines `case-candidates.mjs --new` prints:

- `cut-commit.test.ts:362` with `cut-commit.test.ts:379`: both stand, since the first is a record a person's commit holds and the second Owlery's own commit of a pass that closed nothing, which `landed` finds in two different ways.
- `chain-build-cut.test.ts:109` with `chain-inspection-cut.test.ts:67`: both stand, since a build writes a Status cell and an inspection names a verdict.
- `chain-frame-cut.test.ts:95` with `chain-inspection-cut.test.ts:67`: both stand, since a frame's commit carries its session's files and a batch.
- `chain-build-cut.test.ts:109` with `chain-frame-cut.test.ts:95`: both stand, for the reasons above.
- `chain-route-left.test.ts:108` with `chain-stage-cut.test.ts:59`: both stand, since a route's judgment is found in the records and a stage's commit in the run folder.
- `chain-judgment-cut.test.ts:210` with `chain-route-left.test.ts:108`: both stand from before this work.
- `chain-judgment-cut.test.ts:210` with `chain-stage-cut.test.ts:59`: both stand, for the reason of the route's line.
- `chain-judgments.test.ts:100` with `comment-stages.test.ts:161`: both stand, since each function holds a put-back of its own.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target | `agentory/threads/1798111400-a-stage-cut-before-its-commit-runs-again-whole/gaps.md` *Not verified*, row 1 | the orchestrator's broad run |
| The runs with a real agent, and the screenshot run | `agentory/threads/1798111400-a-stage-cut-before-its-commit-runs-again-whole/gaps.md` *Not verified* | the orchestrator, once the rounds settle |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_r3.test.ts` | exit 0, each probe printing what stood |
| R1: a kept fix pass that closed findings 1 and 2, refused once; the record with the first close alone and `decisions.md` with the step committed by hand; then the finishing | the head holds the step before and none after, and one decision that the pass runs again whole |
| R2: a text that is no record committed by hand at the round's record; the finishing; the file mended and not committed; the finishing; the mended file committed; the finishing | the same stop twice, then finished with its step |
| R3: a kept build refused once, all its files committed by hand; then the finishing | one commit of `frame/plan.md` alone, its cell naming the person's commit, and the step once |
| `node scripts/test-in-electron.mjs` on `cut-commit`, `chain-stage-recorded`, `chain-stage-cut-worktree` and `chain-branch-name` at the target, which hold round 2's Q1, Q2, Q3, Q6 and Q7 as cases | 64 passed |
| `agentic mutate apps/desktop/src/daemon/cut-commit.ts` with `answered.some` made `answered.every`, on `cut-commit` | survived, 39 passed: part of finding 1 |
