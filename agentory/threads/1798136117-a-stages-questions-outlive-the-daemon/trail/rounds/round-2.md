# Review round 2: 1798136117-a-stages-questions-outlive-the-daemon

```aicd
target: ae623193c63f5bb641bc06d46aba360f934804e5, fixes d4bdf9a20d6d57afc617dabc2ddcfdd23e5916df..ae623193c63f5bb641bc06d46aba360f934804e5
```

## Findings

### 1. After the stop over a repeated question, a start runs into the same stop: the sentence names no act that ends it, and a step the person took is still handed to the build as left for them

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/build-stages.ts:297`, `apps/desktop/src/daemon/build-stages.ts:369`, `apps/desktop/test/build-stages.test.ts:107`, `apps/desktop/test/chain-stage-questions.test.ts:177`
evidence: executed `<suite> test/test_tmp_round2.test.ts` and `<suite> test/test_tmp_round2b.test.ts`, the first and the fourth row of `## Probes`; executed `git grep -n -e "asked again what the orchestrator" -e "left for the person, \"" -e "names them and where the rulings stand" -- apps docs agentory/threads/1798136117-a-stages-questions-outlive-the-daemon`
regression: round-1#2
recurs: round-1#2
```

Why it matters: the defect stands in the units the fix of round 1's finding 2 added, the rulings in `buildStage` and the stop in `recordBuild`. The frame's Q21 has the stop end the repeat and name where the rulings stand. The fix does that, and neither says what ends the stop nor reads the state of a step. The function shared with round 1's finding is `recordBuild`.

The orchestrator can rule by leaving a step for the person. A build that cannot build past that step is right to ask again, since the next build starts at once and nobody has taken the step yet. The chain stops, and in the probe:

- A start with nothing changed runs the same build on the same prompt, at the cost of a crafter session, and stops with the same words. The sentence says where the rulings stand and not what to do about them.
- The person took the step in the app, so `decisions.md` read `state: taken`. The next build was still told `Ruled in step 2, left for the person, "Read the flag's page."`, beside the warning that asking again stops the chain. The build has no reason in its prompt to go on, and the chain stopped in the same words.
- The person reversed the decision instead. The next build was given their words. This way leads on, and the sentence does not name it.

The two buttons the fix names are the ones the work item's view shows, "Reverse" and "Mark taken" (`apps/desktop/src/renderer/shared.ts`). The fix was run in a clone. The next build then read `which the person has taken`, and of the five test files of the fourth probe row only the two cases that pin the old sentence failed. The fix pass owes those two, a line in the case of `build-stages.test.ts` for a taken step, and the words "and what ends the stop" after "names them and where the rulings stand" in `frame/design.md` Q21. The search is a sample: a statement in other words escapes it.

```ts
// apps/desktop/src/daemon/build-stages.ts, buildStage: the steps of `rulings`
...steps.filter(opens).map(({ id, does, state }) => `step ${String(id)}, ${state === "taken" ? "which the person has taken" : "left for the person"}, "${does}"`)

// recordBuild: the end of `stops`
The rulings stand in ${relative(worktree, join(directory, RECORD_FILE))}. Press Reverse on a decision that does not fit, or take the step left for you and press Mark taken, and start the chain again`
```

```aicd
verdict: fixed a2dcd7ef0
answer: The next build is told `which the person has taken` for a step marked taken, as the round's fix has it. The sentence of the stop goes further: where the step is already taken and the build asks again, neither of its two buttons is left to press, so it also names committing to the branch what the build lacks. Both cases that pin the sentence, the case of a taken step beside one still left, and Q21 go with it.
```

### 2. A file the person changed after a build asked is handed to the next build as the agent's own draft, to keep or undo, and nothing tells the person

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain-start-refusal.ts:181`, `agentory/threads/1798136117-a-stages-questions-outlive-the-daemon/changelog.md:9`
evidence: executed `<suite> test/test_tmp_round2.test.ts`, the second row of `## Probes`; read `apps/desktop/src/daemon/chain/prompts.ts:842`
regression: round-1#1
recurs: round-1#1
```

Why it matters: the defect stands in `whyNoStart`, in the function `asked` the fix of round 1's finding 1 added. The frame's Q20 has a start go on over files the build left. The fix passes over every loose file, since it cannot tell whose a file is, and its close block says so. The person is told it nowhere.

In the probe the build asked over a clean tree and the chain rested on the usage limit, which can take hours. The person then wrote `notes.txt` in the worktree. The start answered `done`, and the crafter's prompt said of that file: "An earlier stage of this phase left these paths uncommitted. They are a draft no party has read: read it, then keep or undo each." A crafter that keeps the file commits the person's change to the branch, and one that undoes it removes text no commit holds, which nobody can bring back. Before the fix this start was refused, with a sentence that named the file.

The start is still right to go on, for the reason round 1 gave, and a start after a failed build already takes such a file. What is missing is the sentence. The change's own account says only that files "the agent left" are taken, so a person reads that their own are safe. The prompt's words are older than this work and the prompts of the other passes hold the like, so they are left out of this finding.

```md
- **A question asked halfway through a build goes on from the build's draft.** Where the agent left files that no commit holds, the chain starts over them, has the question decided and builds the same part again from there. Owlery cannot tell your own changes in that worktree from the agent's: until the part is built, the next agent may commit a file you changed there or undo it. Commit what you want to keep before you start the chain.
```

```aicd
verdict: fixed ffd6c5330
answer: The crafter is told that a loose file may be an earlier stage's or the person's. It keeps what belongs to its work, undoes only what is plainly an earlier stage's draft, leaves any other as it stands and names each it left in its final message. The build, the fix pass and the passes on line comments and on a failed check take this one wording from `prompts.ts#draftLines`, and `crafter.md` says the same. No record of a stage is committed over a file left outside the work item's directory, so the chain stops on it for the person. The changelog tells the person to commit a change of their own first. The rule in both editions of `docs/architecture` is rewritten with its items of `## Rule changes`.
```

### 3. No case holds that the commit of a repeated question keeps its stop, or takes the worktree's turn

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/build-stages.ts:370`, `apps/desktop/test/chain-stage-questions.test.ts:169`
evidence: executed the `agentic mutate` row of `## Probes`
regression: round-1#2
recurs: round-1#2
```

Why it matters: the defect stands in `recordBuild`, in the line the fix of round 1's finding 2 changed. The frame's Q21 has the stop end the repeat, and the fix hands that stop to the kept commit, so it also holds where git refuses the commit or the daemon ends during it. The code is right: the fourth probe had a hook refuse that commit once, and the next start made it and stopped with the sentence. No case holds it. With `{ stops }` replaced by `{}` the four files that read this line pass, and the chain would then go on to one more build after such an end.

The same line's `inTurn` can go too with every case green. It is what keeps this commit apart from a person's words, which are committed in the same worktree. #705's merge reads the same turn.

The fix pass owes two cases in `apps/desktop/test/chain-stage-questions.test.ts` or, for the second, in `apps/desktop/test/build-stages.test.ts`, each seen red against its mutant.

```ts
// 1. In the world of the Q21 case: the crafter's second session calls
//    refuseOnce(worktree, "chore: record the questions a stage asked") and asks STORE on other grounds.
//    The first run stops with "the hook refuses". The next start starts no session, and the chain
//    stops with the Q21 sentence, the build listed as failed and the tree clean.
// 2. recordBuild with a place whose `left` changes the record, and as its last argument an `inTurn`
//    that notes the act and runs it. The act is noted once, and the head stands where it was before it ran.
```

```aicd
verdict: fixed a213b275d
answer: Two cases, each red against its mutant. In the daemon, git refuses the commit of the repeated question once; the next start makes it, starts no session, and stops with the Q21 sentence, the build listed as failed and the tree clean. In `recordBuild`, the commit is asked for once through the turn given, and the head has not moved when the turn comes.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: a start goes on after a finished build whose phase is open and whose question has no ruling (`apps/desktop/src/daemon/chain-start-refusal.ts:181`), at a start, by the next daemon and past the hold. The reason the round's fix was not taken as written holds: `recordBuild` commits a phase's record only over a clean tree (`noChangeOutside`), so a file that stands after a closed phase is no draft. What the start takes of a person's own is finding 2.

```aicd
confirms: round-1#2
```
What holds: a build that only repeats its phase's ruled questions fails, and the chain stops after it. The reason for reading the words alone holds too. The prompt gives the next build the words and not the grounds, so a repeat usually comes with other grounds, and a stop on whole questions would let it run on. Such a question is committed and ruled on at the next start. The filter `184b3b0c5` removes is not needed, since the order owes each ruling before a build. What the stop leaves open is findings 1 and 3.

```aicd
confirms: round-1#3
```
What holds: the same words on other grounds, with other options or another default, are another question (`apps/desktop/src/daemon/chain/stage-questions.ts:38`). Both sides are read through the same writer and reader, so the two cannot differ for one question. The probe gave 974 generated questions with unusual white space, marks and line ends to records with either line end. None was written twice, and the words the stop compares were the words the record gave back.

What matched: whether the change does what the issue asks. The questions get their ruling at the next start, now over a draft as well, read at `apps/desktop/src/daemon/chain/step.ts:500` and run by the cases of `apps/desktop/test/chain-stage-questions.test.ts`.

What matched: whether what worked before still works, but for finding 2. The merge of the base has no resolution of its own: `git show 27cdb0f08` prints no hunk. #705's merge runs only where the worktree's turn is free, and refuses or waits while a chain runs. The commit of a question takes that turn through `commitRecords`, and through `finishCut` for a kept one. So neither falls inside the other.

What matched: whether the tests protect the change, but for finding 3. The test hunks of the fixes and of the merge were read. The two older refusals of a loose file stand beside the new passes, and each case the fixes rewrote states the new rule. The world of `apps/desktop/test/watch-merge-cases.ts` was moved out of `watch-merge.test.ts`, with exports, one parameter and a header added.

The two editions of the rule in `docs/architecture.md` say one thing, and `frame/design.md` *Rule changes* holds both as they stand.

One subject: `apps/desktop/src/daemon/chain/prompts.ts` still holds the prompts of a work item's stages, and the change adds one part of the build's.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` still holds the start of a chain, and the change adds one read the refusal of a start asks for.

One subject: `apps/desktop/src/daemon/record-blocks.ts` still holds the grammar of the record blocks, with one more kind.

One subject: `apps/desktop/test/build-stages.test.ts` still holds the stages of a build and its passes, and the new case is of a build's prompt and its end.

One subject: `apps/desktop/test/chain-judgments.test.ts` still holds the chain where its rounds and passes are judged.

One subject: `apps/desktop/test/chain-prompts.test.ts` still holds the prompts a chain gives a stage, and the change adds one assert on the build's.

One subject: `apps/desktop/test/chain.test.ts` still holds the order's steps from values.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The promise with a real agent in the running app, whose row is open | `gaps.md` *Not verified*, row 4 | the orchestrator, before the preflight |

## Probes

`<suite>` is `node scripts/test-in-electron.mjs` in `apps/desktop` of a clone at the target.

| Command | Result |
|---|---|
| `<suite> test/test_tmp_round2.test.ts`, a crafter that always asks one question, ruled on once by a step and once by a decision. After the stop the person marks the step taken, or reverses the decision, and starts the chain | Both chains stopped again in the same words. The prompt after the taken step read `Ruled in step 2, left for the person`, with the step `taken` in the record. The prompt after the reversal gave the person's words |
| the same file, a build that asks over a clean tree and a chain that rests on the usage limit, then `notes.txt` written by hand and "Start now" | The start answered `done`. The second crafter's prompt listed `notes.txt` as a path an earlier stage of the phase left, to keep or undo. That crafter left it, and the build failed naming it |
| the same file, 6,000 generated answers, of which the reader took 974 as a question, each added twice to an empty record, one with carriage returns and one with no line end | No question stood twice, and no question's words differed from what the record gave back |
| `<suite> test/test_tmp_round2b.test.ts` with `build-stages`, `chain-stage-questions`, `stage-questions`, `chain-start-refusal` and `chain-prompts`, with the fix of finding 1, a hook refusing the commit of the repeated question once | The next start made the commit with no session and stopped with the new sentence. After "Mark taken" the prompt read `which the person has taken`. 119 cases passed, and the two that pin the old sentence failed |
| `agentic mutate apps/desktop/src/daemon/build-stages.ts`, `STAGE_QUESTIONS_SUBJECT, { stops }, inTurn` replaced by `STAGE_QUESTIONS_SUBJECT, {}, inTurn` and by `STAGE_QUESTIONS_SUBJECT, { stops }`, on `build-stages`, `chain-stage-questions`, `chain-stage-cut` and `chain-build-cut` | the four files pass at the target, and `2 mutants, 0 red, 2 SURVIVED` |
